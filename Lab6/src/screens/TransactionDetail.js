import React, { useEffect, useState, useLayoutEffect } from "react";
import {View,Text,StyleSheet,ScrollView,ActivityIndicator,TouchableOpacity} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function TransactionDetail({ route, navigation }) {
  const { id } = route.params;
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const fetchDetail = async () => {
  try {
    const token = await getToken();
    const res = await api.get(`/transactions/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    setTransaction(res.data);
  } catch (err) {
    console.log("Error fetching transaction detail:", err);
  } finally {
    setLoading(false);
  }
};

  useEffect(() => {
    fetchDetail();
  }, [id]);

  const formatMoney = (amount) => {
    if (amount == null) return "0 đ";
    const num = Number(amount);
    return new Intl.NumberFormat("vi-VN").format(Math.abs(num)) + " đ";
  };

  const getServicesTotal = () => {
    if (!transaction?.services) return 0;
    return transaction.services.reduce(
      (sum, s) => sum + s.price * (s.quantity || 1),
      0
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#bf235c" />
      </View>
    );
  }

  if (!transaction) {
    return (
      <View style={styles.loadingContainer}>
        <Text>No transaction found</Text>
      </View>
    );
  }

  const servicesTotal = getServicesTotal();
  const discount = transaction.priceBeforePromotion
    ? transaction.priceBeforePromotion - transaction.price
    : 0;
  const finalPrice = transaction.price || servicesTotal;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Transaction Detail</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Transaction code</Text>
            <Text style={styles.value}>{transaction.id || transaction._id}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Customer</Text>
            <Text style={styles.value}>
              {transaction.customer?.name || "Guest"}
              {transaction.customer?.phone ? ` - ${transaction.customer.phone}` : ""}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Creation time</Text>
            <Text style={styles.value}>
              {format(new Date(transaction.createdAt), "dd/MM/yyyy HH:mm:ss")}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitleRed}>Services list</Text>

          {transaction.services?.map((service, index) => (
            <View key={service._id || index} style={styles.serviceItem}>
              <View style={styles.serviceNameRow}>
                <Text style={styles.serviceName}>{service.name}</Text>
                {service.quantity > 1 && (
                  <Text style={styles.quantity}>x{service.quantity}</Text>
                )}
              </View>
              <Text style={styles.servicePrice}>{formatMoney(service.price * (service.quantity || 1))}</Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(servicesTotal)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitleRed}>Cost</Text>

          <View style={styles.costRow}>
            <Text style={styles.costLabel}>Amount of money</Text>
            <Text style={styles.costValue}>{formatMoney(servicesTotal)}</Text>
          </View>

          {discount !== 0 && (
            <View style={styles.costRow}>
              <Text style={styles.costLabel}>Discount</Text>
              <Text style={[styles.costValue, styles.discountText]}>
                {discount > 0 ? "-" : "+"}{formatMoney(discount)}
              </Text>
            </View>
          )}

          <View style={styles.finalTotalRow}>
            <Text style={styles.finalTotalLabel}>Total payment</Text>
            <Text style={styles.finalTotalValue}>{formatMoney(finalPrice)}</Text>
          </View>
        </View>

        <View style={{ height: 50 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },

  header: {
    backgroundColor: "#bf235c",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 16,
  },
  backBtn: { padding: 5 },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },

  scroll: { flex: 1, padding: 16 },

  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "600",
    color: "#bf235c",
    marginBottom: 12,
  },
  sectionTitleRed: {
    fontSize: 17,
    fontWeight: "600",
    color: "#bf235c",
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  label: { fontSize: 15, color: "#555" },
  value: { fontSize: 15, color: "#333", fontWeight: "500" },

  serviceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  serviceNameRow: { flex: 1, flexDirection: "row", alignItems: "center" },
  serviceName: { fontSize: 15, color: "#333", flex: 1 },
  quantity: { color: "#bf235c", fontWeight: "bold", marginLeft: 8 },
  servicePrice: { fontSize: 15, color: "#333", fontWeight: "500" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
    marginTop: 10,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalValue: { fontSize: 16, fontWeight: "600", color: "#bf235c" },

  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  costLabel: { fontSize: 15, color: "#555" },
  costValue: { fontSize: 15, color: "#333", fontWeight: "500" },
  discountText: { color: "#e74c3c" },

  finalTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 12,
    marginTop: 12,
  },
  finalTotalLabel: { fontSize: 18, fontWeight: "bold", color: "#333" },
  finalTotalValue: { fontSize: 20, fontWeight: "bold", color: "#bf235c" },
});