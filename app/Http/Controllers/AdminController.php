<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class AdminController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'verified']);
        $this->middleware(function ($request, $next) {
            if (!auth()->user()->is_admin) {
                abort(403, 'Admin access required');
            }
            return $next($request);
        });
    }

    public function settings()
    {
        $settings = DB::table('admin_settings')->pluck('value', 'key');
        
        // Get super admin email from settings
        $superAdminEmail = DB::table('admin_settings')
            ->where('key', 'super_admin_email')
            ->value('value') ?? 'admin@admin.com';
            
        // Get all users for super admin
        $users = [];
        if (auth()->user()->email === $superAdminEmail) {
            $users = DB::table('users')
                ->select('id', 'name', 'email', 'is_admin')
                ->orderBy('name')
                ->get();
        }
        
        return Inertia::render('Admin/Settings', [
            'settings' => $settings,
            'users' => $users,
            'isSuperAdmin' => auth()->user()->email === $superAdminEmail
        ]);
    }
    
    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'spin_cost' => 'required|numeric|min:1|max:100',
            'spin_duration' => 'required|numeric|min:2|max:10',
            'task_multiplier' => 'required|numeric|min:0.1|max:10',
            'super_admin_email' => 'required|email',
        ]);
        
        foreach ($validated as $key => $value) {
            DB::table('admin_settings')
                ->where('key', $key)
                ->update(['value' => $value, 'updated_at' => now()]);
        }
        
        return redirect()->route('admin.settings')->with('success', 'Settings updated successfully!');
    }
    
    public function toggleAdmin(Request $request)
    {
        // Get super admin email from settings
        $superAdminEmail = DB::table('admin_settings')
            ->where('key', 'super_admin_email')
            ->value('value') ?? 'admin@admin.com';
            
        // Only super admin can assign admin privileges
        if (auth()->user()->email !== $superAdminEmail) {
            abort(403, 'Only super admin can assign admin privileges');
        }
        
        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'is_admin' => 'required|boolean'
        ]);
        
        DB::table('users')
            ->where('id', $validated['user_id'])
            ->update(['is_admin' => $validated['is_admin']]);
            
        return redirect()->route('admin.settings')->with('success', 'User admin status updated!');
    }
}