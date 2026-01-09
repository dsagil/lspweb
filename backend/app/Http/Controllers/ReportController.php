<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportController extends Controller
{
    /**
     * Get sales summary with period filter
     */
    public function salesSummary(Request $request)
    {
        $period = $request->get('period', 'today'); // today, week, month, year, custom
        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');
        $cashierId = $request->get('cashier_id');

        $query = Transaction::query();

        // Apply date filter based on period
        switch ($period) {
            case 'today':
                $query->whereDate('created_at', Carbon::today());
                break;
            case 'week':
                $query->whereBetween('created_at', [Carbon::now()->startOfWeek(), Carbon::now()->endOfWeek()]);
                break;
            case 'month':
                $query->whereMonth('created_at', Carbon::now()->month)
                    ->whereYear('created_at', Carbon::now()->year);
                break;
            case 'year':
                $query->whereYear('created_at', Carbon::now()->year);
                break;
            case 'custom':
                if ($startDate && $endDate) {
                    $query->whereBetween('created_at', [
                        Carbon::parse($startDate)->startOfDay(),
                        Carbon::parse($endDate)->endOfDay()
                    ]);
                }
                break;
        }

        // Filter by cashier
        if ($cashierId) {
            $query->where('cashier_id', $cashierId);
        }

        $summary = [
            'total_transactions' => $query->count(),
            'total_revenue' => $query->sum('total'),
            'total_profit' => $query->sum('profit'),
            'total_items_sold' => $query->sum('qty'),
        ];

        return response()->json($summary);
    }

    /**
     * Get profit/loss report with period breakdown
     */
    public function profitLoss(Request $request)
    {
        $period = $request->get('period', 'month');
        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');
        $cashierId = $request->get('cashier_id');

        $query = Transaction::query();

        // Apply date filter
        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [
                Carbon::parse($startDate)->startOfDay(),
                Carbon::parse($endDate)->endOfDay()
            ]);
        }

        // Filter by cashier
        if ($cashierId) {
            $query->where('cashier_id', $cashierId);
        }

        // Group by date
        $groupBy = match ($period) {
            'day' => 'DATE(created_at)',
            'week' => 'DATE(created_at)', // Week view: group by day
            'month' => 'DATE(created_at)', // Month view: group by day
            'year' => 'DATE_FORMAT(created_at, "%Y-%m")', // Year view: group by month
            default => 'DATE(created_at)'
        };

        $report = $query->select(
            DB::raw("$groupBy as period"),
            DB::raw('COUNT(*) as transactions'),
            DB::raw('SUM(qty) as items_sold'),
            DB::raw('SUM(total) as revenue'),
            DB::raw('SUM(harga_pokok * qty) as cost'),
            DB::raw('SUM(profit) as profit')
        )
            ->groupBy(DB::raw($groupBy))
            ->orderBy(DB::raw($groupBy), 'desc')
            ->get();

        // Calculate totals
        $totals = [
            'total_transactions' => $report->sum('transactions'),
            'total_items_sold' => $report->sum('items_sold'),
            'total_revenue' => $report->sum('revenue'),
            'total_cost' => $report->sum('cost'),
            'total_profit' => $report->sum('profit'),
            'profit_margin' => $report->sum('revenue') > 0
                ? round(($report->sum('profit') / $report->sum('revenue')) * 100, 2)
                : 0,
        ];

        return response()->json([
            'report' => $report,
            'totals' => $totals
        ]);
    }

    /**
     * Get transactions list
     */
    public function transactions(Request $request)
    {
        $query = Transaction::with(['cashier', 'product']);

        $startDate = $request->get('start_date');
        $endDate = $request->get('end_date');
        $cashierId = $request->get('cashier_id');

        if ($startDate && $endDate) {
            $query->whereBetween('created_at', [
                Carbon::parse($startDate)->startOfDay(),
                Carbon::parse($endDate)->endOfDay()
            ]);
        }

        if ($cashierId) {
            $query->where('cashier_id', $cashierId);
        }

        $transactions = $query->orderBy('created_at', 'desc')->limit(100)->get();

        return response()->json($transactions);
    }

    /**
     * Get cashier performance report
     */
    public function cashierReport(Request $request)
    {
        $startDate = $request->get('start_date', Carbon::now()->startOfMonth());
        $endDate = $request->get('end_date', Carbon::now());

        $report = Transaction::whereBetween('created_at', [
            Carbon::parse($startDate)->startOfDay(),
            Carbon::parse($endDate)->endOfDay()
        ])
            ->select(
                'cashier_id',
                DB::raw('COUNT(*) as total_transactions'),
                DB::raw('SUM(qty) as total_items'),
                DB::raw('SUM(total) as total_revenue'),
                DB::raw('SUM(profit) as total_profit')
            )
            ->groupBy('cashier_id')
            ->with('cashier:id,name,username')
            ->get();

        return response()->json($report);
    }

    /**
     * Get list of cashiers for filter dropdown
     */
    public function getCashiers()
    {
        $cashiers = User::whereIn('role', ['cashier', 'admin', 'manager'])
            ->select('id', 'name', 'username', 'role')
            ->orderBy('name')
            ->get();

        return response()->json($cashiers);
    }
}
