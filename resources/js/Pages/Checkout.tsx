import { useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

interface CheckoutProps {
    amount: number;
}

export default function Checkout({ amount }: CheckoutProps) {
    const { data, setData, post, processing, errors } = useForm({
        amount: amount,
        payment_method: '',
    });

    interface CheckoutFormData {
        amount: number;
        payment_method: string;
    }

    interface CheckoutFormErrors {
        amount?: string;
        payment_method?: string;
    }

    const submit: React.FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        post(route('rtpay.process'));
    };

    return (
        <AuthenticatedLayout>
            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <form onSubmit={submit} className="space-y-6">
                        <div>
                            <h3 className="text-lg font-medium">Checkout</h3>
                            <p className="mt-1">Total Amount: ${amount}</p>
                        </div>

                        {/* Add payment method selection */}
                        <div>
                            <select
                                value={data.payment_method}
                                onChange={e => setData('payment_method', e.target.value)}
                                className="mt-1 block w-full"
                            >
                                <option value="">Select Payment Method</option>
                                <option value="card">Credit Card</option>
                                <option value="bank">Bank Transfer</option>
                            </select>
                            {errors.payment_method && <div className="text-red-500">{errors.payment_method}</div>}
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="bg-blue-500 text-white px-4 py-2 rounded"
                        >
                            {processing ? 'Processing...' : 'Pay Now'}
                        </button>
                    </form>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
