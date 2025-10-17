<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

class TasksController extends Controller
{
    public function __construct()
    {
        $this->middleware(['auth', 'verified']);
    }

    public function index()
    {
        $user = auth()->user();
        
        // Get all active tasks
        $tasks = DB::table('tasks')
            ->where('is_active', true)
            ->get();
            
        // Get user's task progress for today
        $userTasks = DB::table('user_tasks')
            ->where('user_id', $user->id)
            ->whereDate('task_date', today())
            ->get()
            ->keyBy('task_id');
            
        // Combine tasks with user progress
        $tasksWithProgress = $tasks->map(function ($task) use ($userTasks) {
            $userTask = $userTasks->get($task->id);
            
            return [
                'id' => $task->id,
                'title' => $task->title,
                'description' => $task->description,
                'type' => $task->type,
                'reward_amount' => $task->reward_amount,
                'target_value' => $task->target_value,
                'action_type' => $task->action_type,
                'progress' => $userTask ? $userTask->progress : 0,
                'is_completed' => $userTask ? $userTask->is_completed : false,
                'completed_at' => $userTask ? $userTask->completed_at : null
            ];
        });
        
        return Inertia::render('Tasks', [
            'tasks' => $tasksWithProgress
        ]);
    }
    
    public function complete(Request $request, $taskId)
    {
        $user = auth()->user();
        
        // Get task details
        $task = DB::table('tasks')->where('id', $taskId)->first();
        
        if (!$task || !$task->is_active) {
            return response()->json(['error' => 'Task not found'], 404);
        }
        
        // Check if task is already completed today
        $userTask = DB::table('user_tasks')
            ->where('user_id', $user->id)
            ->where('task_id', $taskId)
            ->whereDate('task_date', today())
            ->first();
            
        if ($userTask && $userTask->is_completed) {
            return response()->json(['error' => 'Task already completed'], 400);
        }
        
        try {
            DB::beginTransaction();
            
            // Update or create user task progress
            DB::table('user_tasks')->updateOrInsert(
                [
                    'user_id' => $user->id,
                    'task_id' => $taskId,
                    'task_date' => today()
                ],
                [
                    'progress' => $task->target_value,
                    'is_completed' => true,
                    'completed_at' => now(),
                    'updated_at' => now()
                ]
            );
            
            // Add reward to user balance
            DB::table('user_balances')->updateOrInsert(
                ['user_id' => $user->id],
                [
                    'balance' => DB::raw('balance + ' . $task->reward_amount),
                    'updated_at' => now()
                ]
            );
            
            DB::commit();
            
            return response()->json([
                'success' => true,
                'message' => 'Task completed! $' . number_format($task->reward_amount, 2) . ' added to your balance.',
                'reward' => $task->reward_amount
            ]);
            
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => 'Failed to complete task'], 500);
        }
    }
}