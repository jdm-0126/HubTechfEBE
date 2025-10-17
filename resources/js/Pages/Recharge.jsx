import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import InputMask from 'react-input-mask';

export default function Recharge({ auth, balance, recharges }) {
    const { data, setData, post, processing, errors } = useForm({
        amount: '',
        payment_method: 'credit_card',
        card_number: '',
        expiry_date: '',
        cvv: ''
    });

    const quickAmounts = [10, 25, 50, 100, 250, 500];

    const submit = (e) => {
        e.preventDefault();
        post(route('recharge.process'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Recharge</h2>}
        >
            <Head title="Recharge" />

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

                    {/* Current Balance */}
                    <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-6 mb-6 text-white">
                        <div className="text-center">
                            <p className="text-green-100 text-sm">Current Balance</p>
                            <p className="text-3xl font-bold">${parseFloat(balance).toFixed(2)}</p>
                        </div>
                    </div>

                    {/* Recharge Form */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <h3 className="font-semibold text-gray-800 mb-4">Add Funds</h3>
                        
                        {/* Quick Amount Buttons */}
                        <div className="grid grid-cols-3 gap-3 mb-4">
                            {quickAmounts.map(amount => (
                                <button
                                    key={amount}
                                    type="button"
                                    onClick={() => setData('amount', amount)}
                                    className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                                        data.amount == amount
                                            ? 'bg-blue-500 text-white border-blue-500'
                                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                                    }`}
                                >
                                    ${amount}
                                </button>
                            ))}
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Custom Amount
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="1"
                                    max="10000"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="Enter amount"
                                    required
                                />
                                {errors.amount && <div className="text-red-600 text-sm mt-1">{errors.amount}</div>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Payment Method
                                </label>
                                <select
                                    value={data.payment_method}
                                    onChange={(e) => setData('payment_method', e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="credit_card">Credit Card</option>
                                    <option value="paypal">PayPal</option>
                                    <option value="stripe">Stripe</option>
                                </select>
                            </div>

                            {data.payment_method === 'credit_card' && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Card Number
                                        </label>
                                        <InputMask
                                            mask="9999 9999 9999 9999"
                                            value={data.card_number}
                                            onChange={(e) => setData('card_number', e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            placeholder="1234 5678 9012 3456"
                                            required
                                        />
                                        {errors.card_number && <div className="text-red-600 text-sm mt-1">{errors.card_number}</div>}
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Expiry Date
                                            </label>
                                            <InputMask
                                                mask="99/99"
                                                value={data.expiry_date}
                                                onChange={(e) => setData('expiry_date', e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="MM/YY"
                                                required
                                            />
                                            {errors.expiry_date && <div className="text-red-600 text-sm mt-1">{errors.expiry_date}</div>}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                CVV
                                            </label>
                                            <InputMask
                                                mask="999"
                                                maskChar={null}
                                                value={data.cvv}
                                                onChange={(e) => setData('cvv', e.target.value)}
                                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                placeholder="123"
                                                type="password"
                                                required
                                            />
                                            {errors.cvv && <div className="text-red-600 text-sm mt-1">{errors.cvv}</div>}
                                        </div>
                                    </div>
                                </>
                            )}

                            {errors.payment && <div className="text-red-600 text-sm">{errors.payment}</div>}

                            <button
                                type="submit"
                                disabled={processing || !data.amount || (data.payment_method === 'credit_card' && (!data.card_number || !data.expiry_date || !data.cvv))}
                                className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {processing ? 'Processing...' : `Recharge $${data.amount || '0'}`}
                            </button>
                        </form>
                    </div>

                    {/* Recent Recharges */}
                    {recharges.length > 0 && (
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="font-semibold text-gray-800 mb-4">Recent Recharges</h3>
                            <div className="space-y-3">
                                {recharges.map((recharge) => (
                                    <div key={recharge.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                ${parseFloat(recharge.amount).toFixed(2)}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(recharge.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            recharge.status === 'completed' 
                                                ? 'bg-green-100 text-green-800'
                                                : recharge.status === 'failed'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {recharge.status}
                                        </span>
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