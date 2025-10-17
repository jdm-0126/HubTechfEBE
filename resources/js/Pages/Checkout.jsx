import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function Checkout({ auth, amount, csrf_token }) {
    const { data, setData, post, processing, errors } = useForm({
        amount: amount || 100,
        payment_method: 'credit_card',
        card_number: '',
        cvv: '',
        expiry_date: '',
        cardholder_name: '',
        billing_zip: '',
        _token: csrf_token
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('rtpay.process'));
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Payment</h2>}
        >
            <Head title="Payment" />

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
                    
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Amount</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={data.amount}
                                        onChange={(e) => setData('amount', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                        required
                                    />
                                    {errors.amount && <div className="text-red-600 text-sm">{errors.amount}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Payment Method</label>
                                    <select
                                        value={data.payment_method}
                                        onChange={(e) => setData('payment_method', e.target.value)}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                    >
                                        <option value="credit_card">Credit Card</option>
                                        <option value="paypal">PayPal</option>
                                        <option value="stripe">Stripe</option>
                                    </select>
                                </div>

                                {data.payment_method === 'credit_card' && (
                                    <>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Cardholder Name</label>
                                            <input
                                                type="text"
                                                value={data.cardholder_name}
                                                onChange={(e) => setData('cardholder_name', e.target.value)}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Card Number</label>
                                            <input
                                                type="text"
                                                value={data.card_number}
                                                onChange={(e) => setData('card_number', e.target.value)}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                                placeholder="1234 5678 9012 3456"
                                                required
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">Expiry Date</label>
                                                <input
                                                    type="text"
                                                    value={data.expiry_date}
                                                    onChange={(e) => setData('expiry_date', e.target.value)}
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                                    placeholder="MM/YY"
                                                    required
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700">CVV</label>
                                                <input
                                                    type="text"
                                                    value={data.cvv}
                                                    onChange={(e) => setData('cvv', e.target.value)}
                                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                                    placeholder="123"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700">Billing ZIP</label>
                                            <input
                                                type="text"
                                                value={data.billing_zip}
                                                onChange={(e) => setData('billing_zip', e.target.value)}
                                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm"
                                                required
                                            />
                                        </div>
                                    </>
                                )}

                                {errors.payment && <div className="text-red-600 text-sm">{errors.payment}</div>}

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
                                >
                                    {processing ? 'Processing...' : `Pay $${data.amount}`}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}