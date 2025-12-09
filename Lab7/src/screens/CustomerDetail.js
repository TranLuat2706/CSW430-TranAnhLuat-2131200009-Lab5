import React, { useState, useEffect, useLayoutEffect } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, FlatList } from "react-native";
import { getCustomerById } from "../api/Api";
import { Ionicons } from "@expo/vector-icons";

export default function CustomerDetail({ route, navigation }) {
    const { customerId } = route.params;
    const [data, setData] = useState(null);

    useLayoutEffect(() => {
      navigation.setOptions({
        headerShown: false,
      });
    }, [navigation]);

    const loadDetail = async () => {
        try {
            const res = await getCustomerById(customerId);
            setData(res.data);
        } catch (err) {
            console.log(err);
        }
    };

    useEffect(() => {
        loadDetail();
    }, []);

    if (!data) return <ActivityIndicator style={{ marginTop: 60 }} size="large" />;

    return (
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Customer Detail</Text>
            <View style={{ width: 40 }} /> 
          </View>
            <Text style={styles.label}>Name: <Text style={styles.bold}>{data.name}</Text></Text>
            <Text style={styles.label}>Phone: <Text style={styles.bold}>{data.phone}</Text></Text>
            <Text style={styles.label}>Total Money: <Text style={styles.bold}>{data.totalSpent} đ</Text></Text>
            <Text style={styles.label}>Time:  
                <Text style={styles.bold}> {data.createdAt}</Text>
            </Text>
            <Text style={styles.label}>Last Update:  
                <Text style={styles.bold}> {data.updatedAt}</Text>
            </Text>

            <View style={styles.btnRow}>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => navigation.navigate("EditCustomer", { customer: data })}>
                    <Text style={styles.btnText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => navigation.navigate("DeleteCustomer", { customerId })}>
                    <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Transaction History</Text>
            {(!data.transactions || data.transactions.length === 0) ? (
                <Text style={styles.empty}>No transactions yet.</Text>
            ) : (
                <FlatList
                    data={data.transactions}
                    keyExtractor={(item) => item._id}
                    renderItem={({ item }) => (
                        <View style={styles.transactionItem}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.txName}>Service: {item.serviceName}</Text>
                                <Text style={styles.txDate}>{formatDate(item.date)}</Text>
                            </View>
                            <Text style={styles.txAmount}>+ {item.amount} đ</Text>
                        </View>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
    backgroundColor: "#bf235c",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 16,
    },
    backBtn: {
      padding: 5,
    },
    headerTitle: {
      color: "#fff",
      fontSize: 20,
      fontWeight: "bold",
    },
    label: { fontSize: 16, marginBottom: 8 , marginLeft: 20, marginTop: 20},
    bold: { fontWeight: "bold" },
    sectionTitle: {
        marginTop: 80,
        marginBottom: 10,
        fontSize: 18,
        fontWeight: "bold",
        color: "#bf235c",
        marginLeft: 20
    },

    transactionItem: {
        padding: 12,
        backgroundColor: "#f8f9fb",
        borderRadius: 10,
        marginBottom: 10,
        flexDirection: "row"
    },
    txName: { fontSize: 15, fontWeight: "600" },
    txDate: { fontSize: 13, color: "#666", marginTop: 2 },
    txAmount: { fontSize: 16, fontWeight: "bold", color: "#1c7c3c", alignSelf: "center" },

    empty: { textAlign: "center", marginTop: 10, fontSize: 15, color: "#999" },
    btnRow: { flexDirection: "row", marginTop: 20, gap: 10 },
    editBtn: {
        flex: 1,
        backgroundColor: "#2196F3",
        padding: 13,
        borderRadius: 8,
        alignItems: "center",
        marginLeft: 20
    },
    deleteBtn: {
        flex: 1,
        backgroundColor: "#bf235cff",
        padding: 13,
        borderRadius: 8,
        alignItems: "center",
        marginRight: 20
    },
    btnText: { color: "white", fontWeight: "bold" }
});
