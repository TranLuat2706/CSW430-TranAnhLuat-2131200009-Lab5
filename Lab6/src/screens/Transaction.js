import React, { useEffect, useState, useCallback } from "react";
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import api from "../api/Api";
import { getToken } from "../utils/storage";
import { format } from "date-fns";

export default function Transaction({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchTransactions = async () => {
    try {
      const token = await getToken();
      const res = await api.get("/transactions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTransactions(res.data || []);
    } catch (error) {
      console.log("Fetch transactions error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTransactions().finally(() => setRefreshing(false));
  }, []);

  const formatMoney = (amount) => {
    return new Intl.NumberFormat("vi-VN").format(amount || 0);
  };

  const getTotalAmount = (services) => {
    return services.reduce((sum, s) => sum + s.price * (s.quantity || 1), 0);
  };

  const renderItem = ({ item }) => {
    const total = getTotalAmount(item.services);
    const isCancelled = item.status === "cancelled" || item.status === "canceled";

    return (
      <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate("TransactionDetail", { id: item._id })
      }
      >
      <View style={styles.headerRow}>
        <Text style={styles.invoiceId}>
          {item.id || item._id} - {format(new Date(item.createdAt), "dd/MM/yy HH:mm")}
        </Text>
        {isCancelled && <Text style={styles.cancelled}>Cancelled</Text>}
      </View>

      {item.services.map((service, index) => (
        <View key={service._id || index} style={styles.serviceRow}>
          <Text style={styles.bullet}>- {service.name}</Text>
          {service.quantity > 1 && (
            <Text style={styles.quantity}> x{service.quantity}</Text>
          )}
        </View>
      ))}

      {item.note && (
        <Text style={styles.note}>- {item.note}</Text>
      )}

      <View style={styles.footerRow}>
        <Text style={styles.customer}>
          Customer: {item.customer?.name || "Guest"}
        </Text>
          <Text style={styles.total}>
            {formatMoney(total)} đ
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaction</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#bf235c" style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={transactions}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#bf235c"]}
            />
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No transaction yet!</Text>
          }
          contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
        />
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AddTransaction")}
      >
        <Text style={styles.addButtonText}>＋</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8f9fb",
  },
  header: {
    backgroundColor: "#bf235c",
    paddingVertical: 16,
    paddingHorizontal: 15,
    paddingTop: 50,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  invoiceId: {
    fontSize: 14,
    color: "#bf235c",
    fontWeight: "600",
  },
  cancelled: {
    color: "#e74c3c",
    fontWeight: "bold",
    fontSize: 13,
  },
  serviceRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 2,
  },
  bullet: {
    fontSize: 14,
    color: "#444",
  },
  quantity: {
    color: "#bf235c",
    fontWeight: "600",
  },
  note: {
    fontSize: 13,
    color: "#777",
    fontStyle: "italic",
    marginTop: 4,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
  },
  customer: {
    fontSize: 14,
    color: "#555",
  },
  total: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#bf235c",
  },
  emptyText: {
    textAlign: "center",
    marginTop: 50,
    color: "#777",
    fontSize: 16,
  },
  addButton: {
    position: "absolute",
    bottom: 25,
    right: 25,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#bf235c",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 36,
    lineHeight: 40,
    fontWeight: "300",
  },
});
