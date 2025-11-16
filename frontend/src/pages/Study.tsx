import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deckAPI, cardAPI, studyAPI } from "../services/api";

const Study = () => {
    const { deckId } = useParams<{ deckId: string }>();
    const navigate = useNavigate();

    const [deck, setDeck] = useState<any>(null);
    const [cards, setCards] = useState<any[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isFlipped, setIsFlipped] = useState(false);
    const [mode, setMode] = useState<"study" | "spaced_repetition">("study");
    const [sessionId, setSessionId] = useState<number | null>(null);
    const [stats, setStats] = useState({ studied: 0, correct: 0 });
    const [loading, setLoading] = useState(true);
    const [showHint, setShowHint] = useState(false);
    const [startTime] = useState(Date.now());

    useEffect(() => {
        if (deckId) {
            loadStudyData();
        }
    }, [deckId, mode]);

    const loadStudyData = async () => {
        try {
            setLoading(true);

            // Load deck
            const deckRes = await deckAPI.getDeck(parseInt(deckId!));
            setDeck(deckRes.data.data);

            // Load cards based on mode
            if (mode === "spaced_repetition") {
                const dueRes = await studyAPI.getDueCards(parseInt(deckId!));
                setCards(dueRes.data.data.dueCards);
            } else {
                const cardsRes = await cardAPI.getCards(parseInt(deckId!));
                setCards(shuffleArray(cardsRes.data.data));
            }

            // Start session
            const sessionRes = await studyAPI.startSession({
                deckId: parseInt(deckId!),
                mode,
            });
            setSessionId(sessionRes.data.data.sessionId);

            setCurrentIndex(0);
            setIsFlipped(false);
        } catch (error) {
            console.error("Failed to load study data:", error);
            alert("Không thể tải dữ liệu học");
            navigate("/decks");
        } finally {
            setLoading(false);
        }
    };

    const shuffleArray = (array: any[]) => {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    };

    const handleFlip = () => {
        setIsFlipped(!isFlipped);
        setShowHint(false);
    };

    const handleNext = (quality?: string) => {
        setStats((prev) => ({ ...prev, studied: prev.studied + 1 }));

        // Submit review for spaced repetition
        if (mode === "spaced_repetition" && quality) {
            studyAPI
                .submitReview({
                    cardId: currentCard.id,
                    quality,
                })
                .catch((err) => console.error("Failed to submit review:", err));
        }

        if (currentIndex < cards.length - 1) {
            setCurrentIndex(currentIndex + 1);
            setIsFlipped(false);
            setShowHint(false);
        } else {
            handleEndSession();
        }
    };

    const handleKnow = () => {
        setStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
        handleNext("good");
    };

    const handleDontKnow = () => {
        handleNext("again");
    };

    const handleQuality = (quality: string) => {
        if (quality === "easy" || quality === "good") {
            setStats((prev) => ({ ...prev, correct: prev.correct + 1 }));
        }
        handleNext(quality);
    };

    const handleEndSession = async () => {
        const duration = Math.floor((Date.now() - startTime) / 1000);

        if (sessionId) {
            try {
                await studyAPI.endSession(sessionId, {
                    cardsStudied: stats.studied,
                    cardsCorrect: stats.correct,
                    durationSeconds: duration,
                });
            } catch (error) {
                console.error("Failed to end session:", error);
            }
        }

        alert(
            `Hoàn thành!\n\nĐã học: ${stats.studied} thẻ\nĐúng: ${
                stats.correct
            } thẻ\nĐộ chính xác: ${
                stats.studied > 0
                    ? Math.round((stats.correct / stats.studied) * 100)
                    : 0
            }%`
        );
        navigate("/decks");
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (cards.length === 0) {
        return (
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-lg shadow p-12 text-center">
                    <p className="text-xl text-gray-500 mb-4">
                        {mode === "spaced_repetition"
                            ? "Không có thẻ nào cần ôn lại!"
                            : "Bộ thẻ này chưa có thẻ nào"}
                    </p>
                    <button
                        onClick={() => navigate("/decks")}
                        className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-md"
                    >
                        Quay lại
                    </button>
                </div>
            </div>
        );
    }

    const currentCard = cards[currentIndex];
    const progress = ((currentIndex + 1) / cards.length) * 100;

    return (
        <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                    <button
                        onClick={() => navigate("/decks")}
                        className="text-primary-600 hover:text-primary-700"
                    >
                        ← Quay lại
                    </button>

                    <div className="flex space-x-2">
                        <button
                            onClick={() => setMode("study")}
                            className={`px-4 py-2 rounded-md ${
                                mode === "study"
                                    ? "bg-primary-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                            }`}
                        >
                            Study Mode
                        </button>
                        <button
                            onClick={() => setMode("spaced_repetition")}
                            className={`px-4 py-2 rounded-md ${
                                mode === "spaced_repetition"
                                    ? "bg-primary-600 text-white"
                                    : "bg-gray-200 text-gray-700"
                            }`}
                        >
                            Spaced Repetition
                        </button>
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-900">
                    {deck?.name}
                </h1>

                {/* Progress Bar */}
                <div className="mt-4">
                    <div className="flex justify-between text-sm text-gray-600 mb-2">
                        <span>
                            {currentIndex + 1} / {cards.length}
                        </span>
                        <span>
                            Đúng: {stats.correct} / {stats.studied}
                        </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </div>

            {/* Flashcard */}
            <div className="mb-6">
                <div
                    className={`flashcard ${isFlipped ? "flipped" : ""}`}
                    onClick={handleFlip}
                >
                    <div className="flashcard-inner relative">
                        {/* Front */}
                        <div className="flashcard-front absolute inset-0 bg-white rounded-xl shadow-2xl p-12 flex items-center justify-center cursor-pointer min-h-[400px]">
                            <div className="text-center">
                                <p className="text-3xl text-gray-900 mb-6">
                                    {currentCard.front}
                                </p>
                                <p className="text-sm text-gray-500">
                                    Click để lật thẻ
                                </p>
                            </div>
                        </div>

                        {/* Back */}
                        <div className="flashcard-back absolute inset-0 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-2xl p-12 flex items-center justify-center cursor-pointer min-h-[400px]">
                            <div className="text-center">
                                <p className="text-3xl text-white mb-6">
                                    {currentCard.back}
                                </p>
                                {showHint && currentCard.hint && (
                                    <p className="text-sm text-primary-100 italic">
                                        Gợi ý: {currentCard.hint}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Hint Button */}
                {!isFlipped && currentCard.hint && (
                    <div className="text-center mt-4">
                        <button
                            onClick={() => setShowHint(true)}
                            className="text-sm text-primary-600 hover:text-primary-700"
                        >
                            💡 Xem gợi ý
                        </button>
                        {showHint && (
                            <p className="text-sm text-gray-600 mt-2 italic">
                                {currentCard.hint}
                            </p>
                        )}
                    </div>
                )}
            </div>

            {/* Action Buttons */}
            {isFlipped && (
                <div className="flex justify-center space-x-4">
                    {mode === "study" ? (
                        <>
                            <button
                                onClick={handleDontKnow}
                                className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium text-lg"
                            >
                                ❌ Không biết
                            </button>
                            <button
                                onClick={handleKnow}
                                className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium text-lg"
                            >
                                ✅ Biết rồi
                            </button>
                        </>
                    ) : (
                        <div className="flex space-x-2">
                            <button
                                onClick={() => handleQuality("again")}
                                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg"
                            >
                                Again
                                <br />
                                <span className="text-xs">&lt; 1 day</span>
                            </button>
                            <button
                                onClick={() => handleQuality("hard")}
                                className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg"
                            >
                                Hard
                                <br />
                                <span className="text-xs">1 day</span>
                            </button>
                            <button
                                onClick={() => handleQuality("good")}
                                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg"
                            >
                                Good
                                <br />
                                <span className="text-xs">3-6 days</span>
                            </button>
                            <button
                                onClick={() => handleQuality("easy")}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                            >
                                Easy
                                <br />
                                <span className="text-xs">7+ days</span>
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Instructions */}
            <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
                <p className="font-medium mb-2">📌 Hướng dẫn:</p>
                <ul className="space-y-1">
                    <li>• Click vào thẻ để lật xem đáp án</li>
                    <li>
                        • <strong>Study Mode:</strong> Đánh giá biết/không biết
                    </li>
                    <li>
                        • <strong>Spaced Repetition:</strong> Đánh giá độ khó để
                        hệ thống tự động lên lịch ôn lại
                    </li>
                </ul>
            </div>
        </div>
    );
};

export default Study;
