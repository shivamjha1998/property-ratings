import React from 'react';
import { View, Text, Image, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MapPin } from 'lucide-react-native';
import { Property } from '../types';

interface PropertyCardProps {
    property: Property;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.9;
const CARD_HEIGHT = CARD_WIDTH * 1.33; // 3:4 aspect ratio

export const PropertyCard: React.FC<PropertyCardProps> = ({ property }) => {
    return (
        <View style={styles.card}>
            {/* Image Section */}
            <View style={styles.imageContainer}>
                <Image source={{ uri: property.imageUrl }} style={styles.image} />

                {/* Layout Badge */}
                <View style={styles.layoutBadge}>
                    <Text style={styles.layoutText}>{property.layout}</Text>
                </View>

                {/* Gradient Overlay */}
                <LinearGradient
                    colors={['transparent', 'rgba(0,0,0,0.7)']}
                    style={styles.gradient}
                />

                {/* Price & Fee Overlay */}
                <View style={styles.priceContainer}>
                    <Text style={styles.price}>{property.price}</Text>
                    {property.adminFee !== "-" && (
                        <Text style={styles.adminFee}>Fee: {property.adminFee}</Text>
                    )}
                </View>
            </View>

            {/* Info Section */}
            <View style={styles.infoContainer}>
                <Text style={styles.title} numberOfLines={1}>{property.title}</Text>

                <View style={styles.addressRow}>
                    <MapPin size={14} color="#666" style={styles.icon} />
                    <Text style={styles.address} numberOfLines={1}>{property.address}</Text>
                </View>

                <View style={styles.tagsContainer}>
                    {property.tags.map((tag, index) => (
                        <View key={index} style={styles.tag}>
                            <Text style={styles.tagText}>{tag}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.detailsRow}>
                    <View style={styles.detailItem}>
                        <View style={styles.dot} />
                        <Text style={styles.detailText}>{property.size}</Text>
                    </View>
                    <View style={styles.detailItem}>
                        <View style={styles.dot} />
                        <Text style={styles.detailText}>{property.access}</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: 'white',
        borderRadius: 24,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#f0f0f0',
    },
    imageContainer: {
        height: '60%',
        width: '100%',
        position: 'relative',
        backgroundColor: '#eee',
    },
    image: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    layoutBadge: {
        position: 'absolute',
        top: 16,
        right: 16,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,

    },
    layoutText: {
        color: 'white',
        fontSize: 12,
        fontWeight: 'bold',
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 100,
    },
    priceContainer: {
        position: 'absolute',
        bottom: 16,
        left: 16,
    },
    price: {
        fontSize: 28,
        fontWeight: 'bold',
        color: 'white',
        textShadowColor: 'rgba(0,0,0,0.3)',
        textShadowOffset: { width: 0, height: 1 },
        textShadowRadius: 2,
    },
    adminFee: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.9)',
        marginTop: 2,
    },
    infoContainer: {
        flex: 1,
        padding: 20,
        justifyContent: 'space-between',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 4,
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    icon: {
        marginRight: 4,
    },
    address: {
        fontSize: 14,
        color: '#666',
        flex: 1,
    },
    tagsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 12,
    },
    tag: {
        backgroundColor: '#f3f4f6',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 12,
        color: '#4b5563',
        fontWeight: '500',
    },
    detailsRow: {
        flexDirection: 'row',
        gap: 16,
    },
    detailItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#3b82f6',
        marginRight: 6,
    },
    detailText: {
        fontSize: 13,
        color: '#4b5563',
    },
});
