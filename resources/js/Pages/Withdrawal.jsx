import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Withdrawal({ auth, balance, withdrawals, withdrawalMethods }) {
    const [showAddMethod, setShowAddMethod] = useState(false);
    
    const { data, setData, post, processing, errors } = useForm({
        amount: '',
        method_id: ''
    });
    
    const { data: methodData, setData: setMethodData, post: postMethod, processing: methodProcessing, errors: methodErrors } = useForm({
        type: 'bank_account',
        account_name: '',
        account_number: '',
        bank_name: ''
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('withdrawal.request'));
    };
    
    const submitMethod = (e) => {
        e.preventDefault();
        postMethod(route('withdrawal.add-method'), {
            onSuccess: () => {
                setShowAddMethod(false);
                setMethodData({
                    type: 'bank_account',
                    account_name: '',
                    account_number: '',
                    bank_name: ''
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Withdrawal</h2>}
        >
            <Head title="Withdrawal" />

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

                    {/* Available Balance */}
                    <div className="bg-gradient-to-r from-red-500 to-red-600 rounded-lg p-6 mb-6 text-white">
                        <div className="text-center">
                            <p className="text-red-100 text-sm">Available Balance</p>
                            <p className="text-3xl font-bold">${parseFloat(balance).toFixed(2)}</p>
                            <p className="text-red-100 text-xs mt-1">Daily limit: $1,000</p>
                        </div>
                    </div>

                    {/* Withdrawal Form */}
                    {withdrawalMethods.length > 0 ? (
                        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                            <h3 className="font-semibold text-gray-800 mb-4">Request Withdrawal</h3>
                            
                            <form onSubmit={submit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Amount (Min: $10, Max: $5,000)
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="10"
                                        max="5000"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                        placeholder="Enter amount"
                                        required
                                    />
                                    {errors.amount && <div className="text-red-600 text-sm mt-1">{errors.amount}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Withdrawal Method
                                    </label>
                                    <select
                                        value={data.method_id}
                                        onChange={(e) => setData('method_id', e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                                        required
                                    >
                                        <option value="">Select method</option>
                                        {withdrawalMethods.map((method) => (
                                            <option key={method.id} value={method.id}>
                                                {method.type.replace('_', ' ').toUpperCase()} - {method.account_name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <button
                                    type="submit"
                                    disabled={processing || !data.amount || !data.method_id}
                                    className="w-full bg-red-600 text-white py-3 px-4 rounded-lg font-semibold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {processing ? 'Processing...' : `Withdraw $${data.amount || '0'}`}
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                            <p className="text-yellow-800 text-sm">Please add a withdrawal method first.</p>
                        </div>
                    )}

                    {/* Add Withdrawal Method */}
                    <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-semibold text-gray-800">Withdrawal Methods</h3>
                            <button
                                onClick={() => setShowAddMethod(!showAddMethod)}
                                className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                            >
                                {showAddMethod ? 'Cancel' : '+ Add Method'}
                            </button>
                        </div>

                        {showAddMethod && (
                            <form onSubmit={submitMethod} className="space-y-4 border-t pt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Type</label>
                                    <select
                                        value={methodData.type}
                                        onChange={(e) => setMethodData('type', e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                    >
                                        <option value="bank_account">Bank Account</option>
                                        <option value="paypal">PayPal</option>
                                        <option value="crypto">Crypto Wallet</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Account Name</label>
                                    <input
                                        type="text"
                                        value={methodData.account_name}
                                        onChange={(e) => setMethodData('account_name', e.target.value)}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                        placeholder="John Doe"
                                        required
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        {methodData.type === 'bank_account' ? 'Account Number' : 
                                         methodData.type === 'paypal' ? 'PayPal Email' : 'Wallet Address'}
                                    </label>
                                    <input
                                        type={methodData.type === 'paypal' ? 'email' : 'text'}
                                        value={methodData.account_number}
                                        onChange={(e) => {
                                            let value = e.target.value;
                                            if (methodData.type === 'bank_account') {
                                                value = value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19);
                                            }
                                            setMethodData('account_number', value);
                                        }}
                                        className="w-full p-3 border border-gray-300 rounded-lg"
                                        placeholder={
                                            methodData.type === 'bank_account' ? '1234 5678 9012 3456' :
                                            methodData.type === 'paypal' ? 'user@example.com' :
                                            '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa'
                                        }
                                        maxLength={methodData.type === 'bank_account' ? 19 : undefined}
                                        required
                                    />
                                </div>

                                {methodData.type === 'bank_account' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Bank Name</label>
                                        <input
                                            type="text"
                                            value={methodData.bank_name}
                                            onChange={(e) => setMethodData('bank_name', e.target.value)}
                                            className="w-full p-3 border border-gray-300 rounded-lg"
                                            placeholder="Bank of America"
                                            required
                                        />
                                    </div>
                                )}

                                <button
                                    type="submit"
                                    disabled={methodProcessing}
                                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {methodProcessing ? 'Adding...' : 'Add Method'}
                                </button>
                            </form>
                        )}

                        {/* Existing Methods */}
                        {withdrawalMethods.length > 0 && (
                            <div className="space-y-2 mt-4">
                                {withdrawalMethods.map((method) => (
                                    <div key={method.id} className="p-3 bg-gray-50 rounded-lg">
                                        <p className="font-medium text-gray-900">
                                            {method.type.replace('_', ' ').toUpperCase()}
                                        </p>
                                        <p className="text-sm text-gray-600">{method.account_name}</p>
                                        <p className="text-sm text-gray-500">***{method.account_number.slice(-4)}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Withdrawal History */}
                    {withdrawals.length > 0 && (
                        <div className="bg-white rounded-lg shadow-sm p-6">
                            <h3 className="font-semibold text-gray-800 mb-4">Withdrawal History</h3>
                            <div className="space-y-3">
                                {withdrawals.map((withdrawal) => (
                                    <div key={withdrawal.id} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                ${parseFloat(withdrawal.amount).toFixed(2)}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(withdrawal.created_at).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                                            withdrawal.status === 'completed' 
                                                ? 'bg-green-100 text-green-800'
                                                : withdrawal.status === 'rejected'
                                                ? 'bg-red-100 text-red-800'
                                                : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {withdrawal.status}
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