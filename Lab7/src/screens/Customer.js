import React, { useEffect, useState, useCallback } from "react";
import { 
    View, Text, FlatList, StyleSheet, TouchableOpacity, 
    ActivityIndicator, RefreshControl 
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function Customer({ navigation }) {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchCustomers = async () => {
        try {
            const token = await getToken();
            const res = await api.get("/customers", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setCustomers(res.data || []);
        } catch (error) {
            console.log("Fetch error:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        fetchCustomers().finally(() => setRefreshing(false));
    }, []);

    const renderItem = ({ item }) => (
        <TouchableOpacity 
            style={styles.card}
            onPress={() => navigation.navigate("CustomerDetail", { customerId: item._id })}
        >
            <View style={{ flex: 1 }}>
                <Text style={styles.name}>Customer: {item.name}</Text>
                <Text style={styles.phone}>Phone: {item.phone}</Text>
                <Text style={styles.money}>Total money: {item.totalSpent} đ</Text>
            </View>

            <View style={styles.guestBox}>
                <Ionicons name="person-circle-outline" size={40} color="#777" />
                <Text style={styles.guestText}>Guest</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
          <View style={styles.header}>
                <Text style={styles.headerTitle}>Customer</Text>
          </View>
            
            {loading ? (
                <ActivityIndicator size="large" style={{ marginTop: 40 }} />
            ) : (
                <FlatList
                    data={customers}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                    }
                    ListEmptyComponent={
                        <Text style={styles.empty}>No customers yet!</Text>
                    }
                    contentContainerStyle={{ padding: 12, paddingBottom: 120 }}
                />
            )}

            <TouchableOpacity
                style={styles.addButton}
                onPress={() => navigation.navigate("AddCustomer")}
            >
                <Text style={styles.addButtonText}>＋</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8f9fb" },

    header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    paddingTop: 50,
    backgroundColor: '#bf235cff',
  },
    headerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

    card: {
        backgroundColor: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 10,
        flexDirection: "row",
        elevation: 2,
    },

    name: { fontSize: 18, fontWeight: "600", color: "#333" },
    phone: { fontSize: 14, color: "#555", marginTop: 4 },
    money: { fontSize: 15, color: "#1c7c3c", marginTop: 4 },

    guestBox: {
        justifyContent: "center",
        alignItems: "center",
        width: 60,
    },
    guestText: { fontSize: 12, color: "#777", marginTop: 2 },

    empty: {
        textAlign: "center",
        color: "#777",
        marginTop: 30,
        fontSize: 16,
    },

    addButton: {
        position: "absolute",
        bottom: 20,
        right: 25,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: "#bf235cff",
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
    },
    addButtonText: {
        color: "#fff",
        fontSize: 32,
        lineHeight: 32,
    },
});

