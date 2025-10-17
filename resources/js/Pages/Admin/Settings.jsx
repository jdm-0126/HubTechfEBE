import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Settings({ auth, settings, users, isSuperAdmin }) {
    const { data, setData, post, processing, errors } = useForm({
        spin_cost: settings.spin_cost || 5,
        spin_duration: settings.spin_duration || 4,
        task_multiplier: settings.task_multiplier || 1,
        super_admin_email: settings.super_admin_email || 'admin@admin.com',
    });
    
    const toggleUserAdmin = (userId, isAdmin) => {
        post(route('admin.toggle-admin'), {
            data: { user_id: userId, is_admin: !isAdmin },
            preserveScroll: true
        });
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('admin.settings.update'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Admin Settings</h2>}
        >
            <Head title="Admin Settings" />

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

                    {/* Settings Form */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <div className="flex items-center mb-6">
                            <i className="bi bi-gear-fill text-2xl text-blue-600 mr-3"></i>
                            <h3 className="text-xl font-bold text-gray-800">System Settings</h3>
                        </div>

                        <form onSubmit={submit} className="space-y-6">
                            {/* Spin Cost */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <i className="bi bi-arrow-clockwise mr-2"></i>
                                    Spin Wheel Cost (USD)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    max="100"
                                    value={data.spin_cost}
                                    onChange={(e) => setData('spin_cost', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="5.00"
                                    required
                                />
                                {errors.spin_cost && <div className="text-red-600 text-sm mt-1">{errors.spin_cost}</div>}
                                <p className="text-gray-500 text-xs mt-1">Amount deducted from user balance per spin</p>
                            </div>

                            {/* Spin Duration */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <i className="bi bi-clock mr-2"></i>
                                    Spin Duration (seconds)
                                </label>
                                <input
                                    type="number"
                                    step="0.5"
                                    min="2"
                                    max="10"
                                    value={data.spin_duration}
                                    onChange={(e) => setData('spin_duration', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="4"
                                    required
                                />
                                {errors.spin_duration && <div className="text-red-600 text-sm mt-1">{errors.spin_duration}</div>}
                                <p className="text-gray-500 text-xs mt-1">How long the wheel spins before stopping (2-10 seconds)</p>
                            </div>

                            {/* Task Multiplier */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    <i className="bi bi-list-check mr-2"></i>
                                    Task Reward Multiplier
                                </label>
                                <input
                                    type="number"
                                    step="0.1"
                                    min="0.1"
                                    max="10"
                                    value={data.task_multiplier}
                                    onChange={(e) => setData('task_multiplier', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="1.0"
                                    required
                                />
                                {errors.task_multiplier && <div className="text-red-600 text-sm mt-1">{errors.task_multiplier}</div>}
                                <p className="text-gray-500 text-xs mt-1">Multiplier applied to all task rewards (1.0 = normal, 2.0 = double)</p>
                            </div>

                            {/* Super Admin Email - Only for current super admin */}
                            {isSuperAdmin && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <i className="bi bi-shield-check mr-2"></i>
                                        Super Admin Email
                                    </label>
                                    <input
                                        type="email"
                                        value={data.super_admin_email}
                                        onChange={(e) => setData('super_admin_email', e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        placeholder="admin@admin.com"
                                        required
                                    />
                                    {errors.super_admin_email && <div className="text-red-600 text-sm mt-1">{errors.super_admin_email}</div>}
                                    <p className="text-gray-500 text-xs mt-1">Only this email can assign admin privileges to other users</p>
                                </div>
                            )}

                            {/* Preview */}
                            <div className="bg-gray-50 rounded-lg p-4">
                                <h4 className="font-medium text-gray-800 mb-2">Preview:</h4>
                                <ul className="text-sm text-gray-600 space-y-1">
                                    <li>• Spin Wheel: ${parseFloat(data.spin_cost).toFixed(2)} per spin ({data.spin_duration}s duration)</li>
                                    <li>• Daily Login: ${(1 * parseFloat(data.task_multiplier)).toFixed(2)} reward</li>
                                    <li>• Complete Profile: ${(5 * parseFloat(data.task_multiplier)).toFixed(2)} reward</li>
                                    <li>• First Payment: ${(10 * parseFloat(data.task_multiplier)).toFixed(2)} reward</li>
                                </ul>
                            </div>

                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {processing ? 'Updating...' : 'Update Settings'}
                            </button>
                        </form>
                    </div>

                    {/* User Management - Only for Super Admin */}
                    {isSuperAdmin && (
                        <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                            <div className="flex items-center mb-4">
                                <i className="bi bi-people-fill text-2xl text-green-600 mr-3"></i>
                                <h3 className="text-xl font-bold text-gray-800">User Management</h3>
                            </div>
                            
                            <div className="space-y-3">
                                {users.map((user) => (
                                    <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div>
                                            <p className="font-medium text-gray-900">{user.name}</p>
                                            <p className="text-sm text-gray-500">{user.email}</p>
                                        </div>
                                        <button
                                            onClick={() => toggleUserAdmin(user.id, user.is_admin)}
                                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                user.is_admin
                                                    ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                                    : 'bg-green-100 text-green-800 hover:bg-green-200'
                                            } transition-colors`}
                                        >
                                            {user.is_admin ? 'Remove Admin' : 'Make Admin'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}