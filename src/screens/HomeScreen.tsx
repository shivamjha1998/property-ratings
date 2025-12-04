import React, { useState, useCallback } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Gesture, GestureDetector, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withSpring,
    runOnJS,
    interpolate,
    Extrapolation,
    withTiming,
    withSequence,
    withDelay,
    FadeInUp,
    FadeOutUp
} from 'react-native-reanimated';
import { Heart, X, Home, Settings, CheckCircle } from 'lucide-react-native';
import { PropertyCard } from '../components/PropertyCard';
import { MOCK_PROPERTIES } from '../data/mockData';
import { Property } from '../types';

const { width } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.25;

export const HomeScreen: React.FC = () => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [likedList, setLikedList] = useState<Property[]>([]);
    const [dislikedList, setDislikedList] = useState<Property[]>([]);
    const [isFinished, setIsFinished] = useState(false);
    const [aiMessage, setAiMessage] = useState("");

    // Animation Values
    const translateX = useSharedValue(0);
    const cardRotate = useSharedValue(0);
    const nextCardScale = useSharedValue(0.95);
    const nextCardOpacity = useSharedValue(0.5);

    const currentProperty = MOCK_PROPERTIES[currentIndex];
    const nextProperty = MOCK_PROPERTIES[currentIndex + 1];

    // AI Feedback Logic
    const triggerAiFeedback = useCallback(() => {
        const msgs = [
            "Noting your preference for higher floors...",
            "You seem to like modern layouts!",
            "Updating recommendations based on price...",
            "Analyzing location preferences..."
        ];
        const randomMsg = msgs[Math.floor(Math.random() * msgs.length)];
        setAiMessage(randomMsg);

        setTimeout(() => setAiMessage(""), 2000);
    }, []);

    const handleSwipeComplete = useCallback((direction: 'left' | 'right') => {
        const property = MOCK_PROPERTIES[currentIndex];

        if (direction === 'right') {
            setLikedList(prev => [...prev, property]);
            triggerAiFeedback();
        } else {
            setDislikedList(prev => [...prev, property]);
        }

        translateX.value = 0;
        cardRotate.value = 0;
        nextCardScale.value = 0.95;
        nextCardOpacity.value = 0.5;

        if (currentIndex >= MOCK_PROPERTIES.length - 1) {
            setIsFinished(true);
        } else {
            setCurrentIndex(prev => prev + 1);
        }
    }, [currentIndex, triggerAiFeedback]);

    const swipe = Gesture.Pan()
        .onUpdate((event) => {
            translateX.value = event.translationX;
            cardRotate.value = interpolate(
                event.translationX,
                [-width / 2, 0, width / 2],
                [-10, 0, 10],
                Extrapolation.CLAMP
            );

            // Animate next card
            nextCardScale.value = interpolate(
                Math.abs(event.translationX),
                [0, width / 2],
                [0.95, 1],
                Extrapolation.CLAMP
            );
            nextCardOpacity.value = interpolate(
                Math.abs(event.translationX),
                [0, width / 2],
                [0.5, 1],
                Extrapolation.CLAMP
            );
        })
        .onEnd((event) => {
            if (Math.abs(event.translationX) > SWIPE_THRESHOLD) {
                const direction = event.translationX > 0 ? 'right' : 'left';
                const targetX = direction === 'right' ? width + 100 : -width - 100;

                translateX.value = withSpring(targetX, { velocity: event.velocityX });
                runOnJS(handleSwipeComplete)(direction);
            } else {
                translateX.value = withSpring(0);
                cardRotate.value = withSpring(0);
                nextCardScale.value = withSpring(0.95);
                nextCardOpacity.value = withSpring(0.5);
            }
        });

    const cardStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { rotate: `${cardRotate.value}deg` }
        ],
    }));

    const nextCardStyle = useAnimatedStyle(() => ({
        transform: [{ scale: nextCardScale.value }],
        opacity: nextCardOpacity.value,
    }));

    const likeLabelStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateX.value, [0, 100], [0, 1]),
    }));

    const nopeLabelStyle = useAnimatedStyle(() => ({
        opacity: interpolate(translateX.value, [0, -100], [0, 1]),
    }));

    const handleButtonPress = (direction: 'left' | 'right') => {
        const targetX = direction === 'right' ? width + 100 : -width - 100;
        translateX.value = withTiming(targetX, { duration: 300 }, () => {
            runOnJS(handleSwipeComplete)(direction);
        });
    };

    if (isFinished) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.finishedContainer}>
                    <View style={styles.checkCircle}>
                        <CheckCircle size={40} color="#16a34a" />
                    </View>
                    <Text style={styles.finishedTitle}>All Caught Up!</Text>
                    <Text style={styles.finishedSubtitle}>
                        You've rated {MOCK_PROPERTIES.length} properties. Our AI has analyzed your preferences.
                    </Text>

                    <View style={styles.likedContainer}>
                        <View style={styles.likedHeader}>
                            <Heart size={16} color="#ec4899" fill="#ec4899" />
                            <Text style={styles.likedTitle}>Liked Properties ({likedList.length})</Text>
                        </View>
                        {likedList.length > 0 ? (
                            likedList.map(p => (
                                <View key={p.id} style={styles.likedItem}>
                                    <Text style={styles.likedItemText}>{p.title} - <Text style={{ fontWeight: 'bold' }}>{p.price}</Text></Text>
                                </View>
                            ))
                        ) : (
                            <Text style={styles.emptyText}>No properties liked yet.</Text>
                        )}
                    </View>

                    <TouchableOpacity
                        style={styles.restartButton}
                        onPress={() => {
                            setIsFinished(false);
                            setCurrentIndex(0);
                            setLikedList([]);
                            setDislikedList([]);
                        }}
                    >
                        <Text style={styles.restartButtonText}>Start Over</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Home size={24} color="#2563eb" />
                        <Text style={styles.logoText}>HomeFinder</Text>
                    </View>
                    <Settings size={24} color="#9ca3af" />
                </View>

                {/* AI Toast */}
                {aiMessage ? (
                    <Animated.View entering={FadeInUp} exiting={FadeOutUp} style={styles.toastContainer}>
                        <View style={styles.toast}>
                            <View style={styles.pulseDot} />
                            <Text style={styles.toastText}>{aiMessage}</Text>
                        </View>
                    </Animated.View>
                ) : null}

                {/* Cards */}
                <View style={styles.cardContainer}>
                    {nextProperty && (
                        <Animated.View style={[styles.cardWrapper, styles.nextCard, nextCardStyle]}>
                            <PropertyCard property={nextProperty} />
                        </Animated.View>
                    )}

                    {currentProperty && (
                        <GestureDetector gesture={swipe}>
                            <Animated.View style={[styles.cardWrapper, cardStyle]}>
                                <PropertyCard property={currentProperty} />

                                {/* Swipe Labels */}
                                <View style={styles.overlayContainer}>
                                    <Animated.View style={[styles.likeLabel, likeLabelStyle]}>
                                        <Text style={styles.labelText}>LIKE</Text>
                                    </Animated.View>
                                    <Animated.View style={[styles.nopeLabel, nopeLabelStyle]}>
                                        <Text style={[styles.labelText, { color: '#ef4444', borderColor: '#ef4444' }]}>NOPE</Text>
                                    </Animated.View>
                                </View>
                            </Animated.View>
                        </GestureDetector>
                    )}
                </View>

                {/* Controls */}
                <View style={styles.controls}>
                    <TouchableOpacity
                        style={[styles.button, styles.passButton]}
                        onPress={() => handleButtonPress('left')}
                    >
                        <X size={32} color="#ef4444" strokeWidth={2.5} />
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.button, styles.likeButton]}
                        onPress={() => handleButtonPress('right')}
                    >
                        <Heart size={32} color="white" fill="currentColor" strokeWidth={2.5} />
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </GestureHandlerRootView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
        backgroundColor: 'white',
        zIndex: 10,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    logoText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2563eb',
        marginLeft: 8,
    },
    toastContainer: {
        position: 'absolute',
        top: 70,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 50,
    },
    toast: {
        backgroundColor: '#4f46e5',
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 5,
    },
    pulseDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#4ade80',
        marginRight: 8,
    },
    toastText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    cardContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        position: 'relative',
    },
    cardWrapper: {
        position: 'absolute',
        width: width * 0.9,
        aspectRatio: 3 / 4,
    },
    nextCard: {
        zIndex: 0,
    },
    overlayContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        pointerEvents: 'none',
    },
    likeLabel: {
        position: 'absolute',
        top: 40,
        left: 40,
        borderWidth: 4,
        borderColor: '#22c55e',
        borderRadius: 8,
        padding: 8,
        transform: [{ rotate: '-15deg' }],
    },
    nopeLabel: {
        position: 'absolute',
        top: 40,
        right: 40,
        borderWidth: 4,
        borderColor: '#ef4444',
        borderRadius: 8,
        padding: 8,
        transform: [{ rotate: '15deg' }],
    },
    labelText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#22c55e',
        letterSpacing: 2,
    },
    controls: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 24,
        paddingBottom: 40,
    },
    button: {
        width: 64,
        height: 64,
        borderRadius: 32,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
        backgroundColor: 'white',
    },
    passButton: {
        borderWidth: 1,
        borderColor: '#fee2e2',
    },
    likeButton: {
        backgroundColor: '#2563eb',
        shadowColor: '#2563eb',
    },
    finishedContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 32,
    },
    checkCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#dcfce7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
    },
    finishedTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 8,
    },
    finishedSubtitle: {
        fontSize: 16,
        color: '#6b7280',
        textAlign: 'center',
        marginBottom: 32,
    },
    likedContainer: {
        width: '100%',
        backgroundColor: 'white',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
    },
    likedHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    likedTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
        marginLeft: 8,
    },
    likedItem: {
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    likedItemText: {
        fontSize: 14,
        color: '#4b5563',
    },
    emptyText: {
        fontSize: 14,
        color: '#9ca3af',
        fontStyle: 'italic',
    },
    restartButton: {
        width: '100%',
        backgroundColor: '#2563eb',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    restartButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});
