<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class EmployeeController extends Controller
{
    /**
     * List all employees with optional search
     */
    public function index(Request $request)
    {
        $query = User::where('role', '!=', 'user');

        // Live search
        if ($request->has('search') && $request->search) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('username', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('phone', 'like', "%{$search}%")
                    ->orWhere('nik', 'like', "%{$search}%");
            });
        }

        // Filter by role
        if ($request->has('role') && $request->role) {
            $query->where('role', $request->role);
        }

        $employees = $query->orderBy('created_at', 'desc')->get();

        return response()->json($employees);
    }

    /**
     * Create a new employee with user account
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'username' => 'required|string|max:255|unique:users',
            'password' => 'required|string|min:6',
            'role' => 'required|string|in:admin,manager,cashier,staff',
            'email' => 'nullable|email|unique:users',
            'phone' => 'nullable|string|max:20',
            'alamat' => 'nullable|string',
            'nik' => 'nullable|string|max:20|unique:users',
            'foto' => 'nullable|string', // URL for now
        ]);

        $employee = User::create([
            'name' => $validated['name'],
            'username' => $validated['username'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'email' => $validated['email'] ?? null,
            'phone' => $validated['phone'] ?? null,
            'alamat' => $validated['alamat'] ?? null,
            'nik' => $validated['nik'] ?? null,
            'foto' => $validated['foto'] ?? null,
        ]);

        return response()->json([
            'message' => 'Employee created successfully',
            'employee' => $employee
        ], 201);
    }

    /**
     * Get a single employee
     */
    public function show(User $employee)
    {
        return response()->json($employee);
    }

    /**
     * Update an employee
     */
    public function update(Request $request, User $employee)
    {
        $validated = $request->validate([
            'name' => 'sometimes|required|string|max:255',
            'username' => 'sometimes|required|string|max:255|unique:users,username,' . $employee->id,
            'password' => 'nullable|string|min:6',
            'role' => 'sometimes|required|string|in:admin,manager,cashier,staff',
            'email' => 'nullable|email|unique:users,email,' . $employee->id,
            'phone' => 'nullable|string|max:20',
            'alamat' => 'nullable|string',
            'nik' => 'nullable|string|max:20|unique:users,nik,' . $employee->id,
            'foto' => 'nullable|string',
        ]);

        if (isset($validated['password']) && $validated['password']) {
            $validated['password'] = Hash::make($validated['password']);
        } else {
            unset($validated['password']);
        }

        $employee->update($validated);

        return response()->json([
            'message' => 'Employee updated successfully',
            'employee' => $employee
        ]);
    }

    /**
     * Delete an employee
     */
    public function destroy(User $employee)
    {
        $employee->delete();

        return response()->json([
            'message' => 'Employee deleted successfully'
        ]);
    }
}
