import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ auth, transactions, stats }) {
    const menuItems = [
        { name: 'Main', icon: 'bi-house-door', route: 'dashboard', color: 'bg-blue-500' },
        { name: 'Company Profile', icon: 'bi-building', route: 'profile.edit', color: 'bg-green-500' },
        { name: 'Payment', icon: 'bi-credit-card', route: 'rtpay.checkout', color: 'bg-purple-500' },
        { name: 'Recharge', icon: 'bi-plus-circle', route: 'recharge.index', color: 'bg-emerald-500' },
        { name: 'Withdrawal', icon: 'bi-arrow-down-circle', route: 'withdrawal.index', color: 'bg-red-500' },
        { name: 'Invite Friends', icon: 'bi-people', route: 'dashboard', color: 'bg-yellow-500' },
        { name: 'Tasks', icon: 'bi-list-check', route: 'tasks.index', color: 'bg-indigo-500' },
        { name: 'Spin Wheel', icon: 'bi-arrow-clockwise', route: 'spin.wheel', color: 'bg-pink-500' },
        { name: 'Video Tutorial', icon: 'bi-play-circle', route: 'dashboard', color: 'bg-orange-500' },
        { name: 'Wealth Management', icon: 'bi-graph-up', route: 'dashboard', color: 'bg-teal-500' }
    ];
    
    // Add admin menu item only for admins
    if (auth.user.is_admin) {
        menuItems.push({ name: 'Admin', icon: 'bi-gear-fill', route: 'admin.settings', color: 'bg-gray-600' });
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Dashboard</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-6">
                <div className="max-w-md mx-auto px-4">
                    {/* Menu Icons Grid */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        {menuItems.filter(item => item.name !== 'Admin' || auth.user.is_admin).map((item, index) => (
                            <a
                                key={index}
                                href={route(item.route)}
                                className="flex flex-col items-center p-3 hover:bg-gray-50 rounded-lg transition-colors"
                            >
                                <div className={`w-14 h-14 ${item.color} rounded-2xl flex items-center justify-center mb-2 shadow-sm`}>
                                    <i className={`${item.icon} text-white text-2xl`}></i>
                                </div>
                                <span className="text-xs font-medium text-gray-700 text-center leading-tight">{item.name}</span>
                            </a>
                        ))}
                    </div>


                </div>
            </div>
        </AuthenticatedLayout>
    );
}