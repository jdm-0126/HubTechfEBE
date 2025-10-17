import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';

export default function Tasks({ auth, tasks }) {
    const [taskList, setTaskList] = useState(tasks);
    const [completingTask, setCompletingTask] = useState(null);

    const completeTask = async (taskId) => {
        setCompletingTask(taskId);
        
        try {
            const response = await axios.post(`/tasks/${taskId}/complete`);
            
            // Update task list
            setTaskList(prev => prev.map(task => 
                task.id === taskId 
                    ? { ...task, is_completed: true, progress: task.target_value, completed_at: new Date() }
                    : task
            ));
            
            alert(response.data.message);
            
        } catch (error) {
            alert(error.response?.data?.error || 'Failed to complete task');
        } finally {
            setCompletingTask(null);
        }
    };

    const getTaskIcon = (actionType) => {
        const icons = {
            'login': 'bi-box-arrow-in-right',
            'payment': 'bi-credit-card',
            'referral': 'bi-people',
            'spin': 'bi-arrow-clockwise',
            'profile': 'bi-person-gear',
            'recharge': 'bi-plus-circle'
        };
        return icons[actionType] || 'bi-check-circle';
    };

    const getTaskTypeColor = (type) => {
        const colors = {
            'daily': 'bg-blue-500',
            'weekly': 'bg-purple-500',
            'one_time': 'bg-green-500'
        };
        return colors[type] || 'bg-gray-500';
    };

    const getTaskInstructions = (actionType) => {
        const instructions = {
            'login': 'Simply log into your account daily to earn this reward',
            'payment': 'Make any payment or purchase to complete this task',
            'referral': 'Invite friends using your referral link and earn when they join',
            'spin': 'Go to Spin Wheel and use your daily spin to complete this task',
            'profile': 'Complete your profile information in account settings',
            'recharge': 'Add funds to your account using the recharge feature'
        };
        return instructions[actionType] || 'Complete the specified action to earn rewards';
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Tasks</h2>}
        >
            <Head title="Tasks" />

            <div className="py-6">
                <div className="max-w-md mx-auto px-4">
                    {/* Back Button */}
                    <div className="mb-4">
                        <button
                            onClick={() => window.history.back()}
                            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <i className="bi bi-arrow-left text-xl mr-2"></i>
                            <span className="text-sm font-medium">Back</span>
                        </button>
                    </div>

                    {/* Tasks Header */}
                    <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-lg p-6 mb-6 text-white">
                        <div className="text-center">
                            <h3 className="text-lg font-semibold mb-2">Complete Tasks & Earn Rewards</h3>
                            <p className="text-indigo-100 text-sm">
                                {taskList.filter(t => t.is_completed).length} of {taskList.length} tasks completed today
                            </p>
                        </div>
                    </div>

                    {/* Tasks List */}
                    <div className="space-y-4">
                        {taskList.map((task) => (
                            <div key={task.id} className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
                                <div className="flex items-start justify-between">
                                    <div className="flex items-start space-x-3 flex-1">
                                        {/* Task Icon */}
                                        <div className={`w-10 h-10 ${getTaskTypeColor(task.type)} rounded-full flex items-center justify-center flex-shrink-0`}>
                                            <i className={`${getTaskIcon(task.action_type)} text-white`}></i>
                                        </div>
                                        
                                        {/* Task Details */}
                                        <div className="flex-1">
                                            <div className="flex items-center space-x-2 mb-1">
                                                <h4 className="font-semibold text-gray-900">{task.title}</h4>
                                                <span className={`px-2 py-1 text-xs font-medium rounded-full text-white ${getTaskTypeColor(task.type)}`}>
                                                    {task.type.replace('_', ' ').toUpperCase()}
                                                </span>
                                            </div>
                                            
                                            <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                                            
                                            {/* How to Complete */}
                                            <div className="mb-2 p-2 bg-gray-50 rounded text-xs text-gray-700">
                                                <strong>How to complete:</strong> {getTaskInstructions(task.action_type)}
                                            </div>
                                            
                                            {/* Progress Bar */}
                                            <div className="mb-2">
                                                <div className="flex justify-between text-xs text-gray-500 mb-1">
                                                    <span>Progress</span>
                                                    <span>{task.progress}/{task.target_value}</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div 
                                                        className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                                                        style={{ width: `${(task.progress / task.target_value) * 100}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                            
                                            {/* Reward */}
                                            <div className="flex items-center justify-between">
                                                <span className="text-sm font-medium text-green-600">
                                                    Reward: ${parseFloat(task.reward_amount).toFixed(2)}
                                                </span>
                                                
                                                {task.is_completed ? (
                                                    <div className="flex items-center text-green-600">
                                                        <i className="bi bi-check-circle-fill mr-1"></i>
                                                        <span className="text-sm font-medium">Completed</span>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => completeTask(task.id)}
                                                        disabled={completingTask === task.id}
                                                        className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                    >
                                                        {completingTask === task.id ? 'Completing...' : 'Complete'}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {taskList.length === 0 && (
                        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
                            <i className="bi bi-list-check text-4xl text-gray-400 mb-4"></i>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No Tasks Available</h3>
                            <p className="text-gray-600">Check back later for new tasks and rewards!</p>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}