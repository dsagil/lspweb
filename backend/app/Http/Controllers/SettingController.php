<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SettingController extends Controller
{
    /**
     * Get all settings
     */
    public function index()
    {
        $settings = Setting::pluck('value', 'key');
        return response()->json($settings);
    }

    /**
     * Update settings
     */
    public function update(Request $request)
    {
        try {
            $data = $request->all(); // Expecting key-value pairs
            Log::info('Settings update payload:', $data);

            foreach ($data as $key => $value) {
                // Handle arrays (like holidays)
                if (is_array($value)) {
                    $value = json_encode($value);
                }

                Setting::updateOrCreate(
                    ['key' => $key],
                    ['value' => $value]
                );
            }

            return response()->json(['message' => 'Settings saved successfully', 'settings' => $data]);
        } catch (\Exception $e) {
            Log::error('Settings save error: ' . $e->getMessage());
            return response()->json(['error' => 'Server error: ' . $e->getMessage()], 500);
        }
    }
}
