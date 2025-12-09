import React, { useEffect, useState, useLayoutEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { format } from "date-fns";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function TransactionDetail({ route, navigation }) {
  const { id } = route.params;
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);

  const [menuVisible, setMenuVisible] = useState(false);
  const [warningVisible, setWarningVisible] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, []);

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

  const cancelTransaction = async () => {
    try {
      const token = await getToken();

      await api.delete(`/transactions/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setWarningVisible(false);
      Alert.alert("Success", "Transaction has been canceled");
      navigation.goBack();
    } catch (err) {
      console.log("Cancel error:", err.response?.data);
      Alert.alert("Error", "Failed to cancel transaction");
    }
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
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Transaction detail</Text>

        <TouchableOpacity onPress={() => setMenuVisible(!menuVisible)}>
          <Ionicons name="ellipsis-vertical" size={26} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* DROPDOWN MENU */}
      {menuVisible && (
        <View style={styles.menuBox}>
          <TouchableOpacity style={styles.menuItem}>
            <Text style={styles.menuText}>See more details</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => {
              setMenuVisible(false);
              setWarningVisible(true);
            }}
          >
            <Text style={[styles.menuText, { color: "red" }]}>
              Cancel transaction
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView style={styles.scroll}>
        {/* GENERAL INFORMATION */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>General information</Text>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Transaction code</Text>
            <Text style={styles.value}>{transaction.id || transaction._id}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Customer</Text>
            <Text style={styles.value}>
              {transaction.customer?.name}
              {transaction.customer?.phone
                ? ` - ${transaction.customer.phone}`
                : ""}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Creation time</Text>
            <Text style={styles.value}>
              {format(new Date(transaction.createdAt), "dd/MM/yyyy HH:mm:ss")}
            </Text>
          </View>
        </View>

        {/* SERVICES LIST */}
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
              <Text style={styles.servicePrice}>
                {formatMoney(service.price * (service.quantity || 1))}
              </Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatMoney(servicesTotal)}</Text>
          </View>
        </View>

        {/* COST */}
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
                {discount > 0 ? "-" : "+"}
                {formatMoney(discount)}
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

      {/* WARNING POPUP */}
      {warningVisible && (
        <View style={styles.popupOverlay}>
          <View style={styles.popupBox}>
            <Text style={styles.popupTitle}>Warning</Text>
            <Text style={styles.popupMsg}>
              Are you sure you want to cancel this transaction?{"\n"}
              This will affect the customer transaction information.
            </Text>

            <View style={styles.popupBtnRow}>
              <TouchableOpacity
                style={styles.popupYes}
                onPress={cancelTransaction}
              >
                <Text style={styles.popupYesText}>YES</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.popupCancel}
                onPress={() => setWarningVisible(false)}
              >
                <Text style={styles.popupCancelText}>CANCEL</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

/* ------------------------------- STYLES ------------------------------- */

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f9fb" },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  header: {
    backgroundColor: "#bf235c",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 16,
    alignItems: "center",
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "bold" },

  scroll: { flex: 1, padding: 16 },

  section: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 3,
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
  value: { fontSize: 15, fontWeight: "500", color: "#333" },

  serviceItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  serviceNameRow: { flexDirection: "row", flex: 1 },
  serviceName: { fontSize: 15, flex: 1 },
  quantity: { color: "#bf235c", fontWeight: "bold", marginLeft: 8 },
  servicePrice: { fontSize: 15, fontWeight: "500" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    marginTop: 10,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalValue: { fontSize: 16, fontWeight: "600", color: "#bf235c" },

  costRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  costLabel: { fontSize: 15, color: "#666" },
  costValue: { fontSize: 15, fontWeight: "500", color: "#333" },
  discountText: { color: "#e74c3c" },

  finalTotalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  finalTotalLabel: { fontSize: 18, fontWeight: "bold" },
  finalTotalValue: { fontSize: 20, color: "#bf235c", fontWeight: "bold" },

  /* MENU DROPDOWN */
  menuBox: {
    position: "absolute",
    top: 95,
    right: 15,
    width: 180,
    backgroundColor: "#fff",
    borderRadius: 8,
    elevation: 5,
    zIndex: 20,
    paddingVertical: 8,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  menuText: {
    fontSize: 15,
    color: "#333",
  },

  /* POPUP WARNING */
  popupOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 50,
  },
  popupBox: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  popupMsg: {
    fontSize: 15,
    color: "#555",
    marginBottom: 25,
    lineHeight: 20,
  },
  popupBtnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  popupYesText: {
    color: "#bf235c",
    fontWeight: "bold",
    fontSize: 16,
    marginRight: 20,
  },
  popupCancelText: {
    fontSize: 16,
    color: "#666",
  },
});
