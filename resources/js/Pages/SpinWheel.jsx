import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import axios from 'axios';

export default function SpinWheel({ auth, prizes, leaderboard, balance, spinCost, spinDuration }) {
    const [isSpinning, setIsSpinning] = useState(false);
    const [result, setResult] = useState(null);
    const [currentBalance, setCurrentBalance] = useState(parseFloat(balance || 0));
    const [selectedCards, setSelectedCards] = useState([]);

    const handleSpin = async () => {
        if (isSpinning || currentBalance < parseFloat(spinCost || 5)) return;

        setIsSpinning(true);
        setResult(null);
        setSelectedCards([]);

        // Animate card selection
        const cardAnimation = setInterval(() => {
            setSelectedCards(prev => {
                const newCard = Math.floor(Math.random() * prizes.length);
                return [newCard];
            });
        }, 100);

        try {
            const response = await axios.post('/spin-wheel/spin');
            const { prize } = response.data;

            setTimeout(() => {
                clearInterval(cardAnimation);
                const winningIndex = prizes.findIndex(p => p.id === prize.id);
                setSelectedCards([winningIndex]);
                setResult(prize);
                setIsSpinning(false);
                setCurrentBalance(prev => prev - parseFloat(spinCost || 5) + (prize.value || 0));
            }, 2000);

        } catch (error) {
            console.error('Spin error:', error);
            clearInterval(cardAnimation);
            setIsSpinning(false);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Spin Wheel</h2>}
        >
            <Head title="Spin Wheel" />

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

                    {/* Spin Wheel Container */}
                    <div className="bg-gradient-to-br from-purple-600 rounded-2xl p-6 mb-6 text-white">
                        <div className="text-center mb-6">
                            <h3 className="text-2xl font-bold mb-2">🎰 Lucky Spin</h3>
                            <p className="text-purple-100 text-sm">
                                💰 Each spin costs ${parseFloat(spinCost || 5).toFixed(2)} | Balance: ${currentBalance.toFixed(2)}
                            </p>
                        </div>



                        {/* Prize Cards */}
                        <div className="grid grid-cols-3 gap-4 mb-6">
                            {prizes.map((prize, index) => (
                                <div
                                    key={prize.id}
                                    className={`p-4 rounded-xl text-center transition-all duration-300 ${
                                        selectedCards.includes(index)
                                            ? 'bg-yellow-400 text-black scale-110 shadow-2xl'
                                            : 'bg-white bg-opacity-20 text-white hover:bg-opacity-30'
                                    }`}
                                >
                                    <div className="text-2xl mb-2">
                                        {prize.value > 0 ? '💰' : '🎯'}
                                    </div>
                                    <div className="font-bold text-sm">
                                        {prize.value > 0 ? `$${prize.value}` : prize.name}
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Spin Button */}
                        <div className="text-center">
                            <button
                                onClick={handleSpin}
                                disabled={isSpinning || currentBalance < parseFloat(spinCost || 5)}
                                className={`px-12 py-4 rounded-full font-bold text-lg transition-all duration-300 transform ${
                                    !isSpinning && currentBalance >= parseFloat(spinCost || 5)
                                        ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white hover:scale-105 shadow-lg hover:shadow-xl active:scale-95'
                                        : 'bg-gray-400 text-gray-600 cursor-not-allowed'
                                } ${isSpinning ? 'animate-pulse' : ''}`}
                            >
                                {isSpinning ? '🎰 SPINNING...' :
                                 currentBalance < parseFloat(spinCost || 5) ? '💰 INSUFFICIENT FUNDS' : '🎯 SPIN NOW!'}
                            </button>
                        </div>

                        {/* Result */}
                        {result && (
                            <div className="mt-6 p-4 bg-white bg-opacity-20 backdrop-blur-sm rounded-xl text-center animate-bounce">
                                <div className="text-4xl mb-2">{result.value > 0 ? '🎉' : '😔'}</div>
                                <h3 className="font-bold text-xl mb-1">{result.value > 0 ? 'Congratulations!' : 'Better luck next time!'}</h3>
                                <p className="text-lg">You got: <span className="font-bold text-yellow-300">{result.name}</span></p>
                                {result.value > 0 ? (
                                    <p className="text-sm text-purple-100 mt-1">+${result.value} added to your balance!</p>
                                ) : (
                                    <p className="text-sm text-purple-100 mt-1">Spin cost: -${parseFloat(spinCost || 5).toFixed(2)}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Info Message */}
                    <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center">
                            <i className="bi bi-info-circle text-blue-500 mr-2"></i>
                            <p className="text-blue-700 text-sm">Spin costs ${parseFloat(spinCost || 5).toFixed(2)}. Win up to $100! {currentBalance < parseFloat(spinCost || 5) ? 'Add funds via Recharge to play.' : 'Good luck!'}</p>
                        </div>
                    </div>

                    {/* Leaderboard */}
                    <div className="bg-white rounded-lg shadow-sm p-6">
                        <h3 className="font-bold text-gray-800 mb-4 flex items-center">
                            <i className="bi bi-trophy-fill text-yellow-500 mr-2"></i>
                            Top Winners
                        </h3>

                        {leaderboard.length > 0 ? (
                            <div className="space-y-3">
                                {leaderboard.map((winner, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white mr-3 ${
                                                index === 0 ? 'bg-yellow-500' :
                                                index === 1 ? 'bg-gray-400' :
                                                index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                                            }`}>
                                                {index + 1}
                                            </div>
                                            <span className="font-medium text-gray-900">{winner.name}</span>
                                        </div>
                                        <span className="font-bold text-green-600">
                                            ${parseFloat(winner.total_winnings).toFixed(2)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                <i className="bi bi-trophy text-4xl mb-2"></i>
                                <p>No winners yet. Be the first!</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
