import React, { useEffect, useState, useCallback} from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, Alert} from "react-native";
import api from "../api/Api";
import Ionicons from 'react-native-vector-icons/Ionicons';
import { getToken, removeToken } from "../utils/storage";

export default function HomeScreen({ navigation }) {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchServices = async () => {
        try {
            setLoading(true);
            const token = await getToken();
            if (!token) {
                Alert.alert('Error', 'Token not found. Please log in again.');
                navigation.reset('Login');
                return;
            }

            const response = await api.get('/services', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setServices(response.data || []);
        } catch (error) {
            console.error('Error fetching services:', error);
            Alert.alert('Error', error.message || 'Failed to fetch services');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        fetchServices().finally(() => setRefreshing(false));
    }, []);

    const handleLogout = async () => {
        await removeToken();
        navigation.reset({
            index: 0,
            routes: [{ name: 'Login' }],
        });
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('ServiceDetail', { serviceId: item._id })}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.price}>{item.price} đ</Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>KAMI Services</Text>
                <TouchableOpacity onPress={handleLogout}>
                <Text style={styles.logout}>Log out</Text>
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator size="large" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                data={services}
                keyExtractor={(item) => item._id?.toString()}
                renderItem={renderItem}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    <Text style={{ textAlign: 'center', color: '#777', marginTop: 30 }}>
                    No services yet!
                    </Text>
                }
                contentContainerStyle={{ padding: 10 }}
                />
            )}

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate('AddService')}
            >
                <Text style={styles.addButtonText}>＋</Text>
            </TouchableOpacity>
            <View style={styles.bottomNav}>
                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="home" size={22} color="#bf235cff" />
                    <Text style={[styles.navText, styles.navActive]}>Home</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="cash-outline" size={22} color="#777" />
                    <Text style={styles.navText}>Transaction</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="people-outline" size={22} color="#777" />
                    <Text style={styles.navText}>Customer</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.navItem}>
                    <Ionicons name="settings-outline" size={22} color="#777" />
                    <Text style={styles.navText}>Setting</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fb' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: '#bf235cff',
  },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
  logout: { color: '#fff', fontSize: 14 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginVertical: 6,
    elevation: 2,
  },
  name: { fontSize: 16, fontWeight: '600' },
  price: { fontSize: 14, color: '#555', marginTop: 4 },
  addButton: {
    position: 'absolute',
    bottom: 80,
    right: 25,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#bf235cff',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  addButtonText: { color: '#ffffffff', fontSize: 32, lineHeight: 32 },
  bottomNav: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 60,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#ccc',
    justifyContent: 'space-around',
    alignItems: 'center',
    },

    navItem: {
        flex: 1,
        alignItems: 'center',
    },

    navText: {
        fontSize: 12,
        color: '#777',
    },

    navActive: {
        color: '#bf235cff',
        fontWeight: 'bold',
    },
});
