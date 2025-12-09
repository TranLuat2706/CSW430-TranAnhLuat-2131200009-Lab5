import React, { useState, useEffect, useLayoutEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Dropdown } from "react-native-element-dropdown";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function AddTransaction({ navigation }) {
  const [customers, setCustomers] = useState([]);
  const [services, setServices] = useState([]);

  const [customerId, setCustomerId] = useState("");
  const [selectedServices, setSelectedServices] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [note, setNote] = useState("");

  const [loading, setLoading] = useState(true);

  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, []);

  const loadData = async () => {
    try {
      const token = await getToken();

      const c = await api.get("/customers", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const s = await api.get("/services", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCustomers(c.data);
      setServices(s.data);
    } catch (err) {
      Alert.alert("Error", "Cannot load list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleService = (serviceId) => {
    if (selectedServices.includes(serviceId)) {
      setSelectedServices(selectedServices.filter((id) => id !== serviceId));
    } else {
      setSelectedServices([...selectedServices, serviceId]);
      if (!quantities[serviceId]) {
        setQuantities({ ...quantities, [serviceId]: 1 });
      }
    }
  };

  const changeQty = (id, delta) => {
    let old = quantities[id] || 1;
    let next = Math.max(1, old + delta);
    setQuantities({ ...quantities, [id]: next });
  };

  const total = selectedServices.reduce(
    (sum, sid) => {
      const s = services.find((x) => x._id === sid);
      return sum + (s?.price || 0) * (quantities[sid] || 1);
    },
    0
  );

  const handleAdd = async () => {
    if (!customerId || selectedServices.length === 0)
      return Alert.alert("Error", "Please select customer & service(s)");

    const token = await getToken();

    const payload = {
      customerId,
      services: selectedServices.map((sid) => ({
        _id: sid,
        quantity: quantities[sid] || 1,
        userID: customerId,
      })),
      note,
    };

    try {
      await api.post(`/transactions`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      Alert.alert("Success", "Transaction created!");
      navigation.goBack();
    } catch (err) {
      console.log("ERR:", err.response?.data);
      Alert.alert("Error", "Failed to create transaction");
    }
  };

  if (loading)
    return <ActivityIndicator size="large" style={{ marginTop: 60 }} />;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Transaction</Text>
        <View style={{ width: 30 }} />
      </View>

      {/* Customer */}
      <Text style={styles.label}>Customer *</Text>
      <Dropdown
        style={styles.dropdown}
        data={customers.map((c) => ({ label: c.name, value: c._id }))}
        labelField="label"
        valueField="value"
        placeholder="Select customer"
        value={customerId}
        onChange={(item) => setCustomerId(item.value)}
      />

      {/* Services */}
      <Text style={styles.label}>Services *</Text>

      {services.map((s) => (
        <View key={s._id} style={styles.serviceItem}>
          {/* Checkbox + name */}
          <TouchableOpacity
            style={styles.serviceHeader}
            onPress={() => toggleService(s._id)}
          >
            <View
              style={[
                styles.circle,
                selectedServices.includes(s._id) && styles.circleActive,
              ]}
            />
            <Text style={styles.serviceName}>{s.name}</Text>
          </TouchableOpacity>

          {/* If selected → show qty + executor + price */}
          {selectedServices.includes(s._id) && (
            <>
              <View style={styles.qtyRow}>
                {/* Quantity increment */}
                <View style={styles.qtyBox}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => changeQty(s._id, -1)}
                  >
                    <Text style={styles.qtyBtnText}>-</Text>
                  </TouchableOpacity>

                  <View style={styles.qtyNumber}>
                    <Text style={styles.qtyNumberText}>
                      {quantities[s._id]}
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => changeQty(s._id, 1)}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                {/* Executor dropdown (UI only) */}
                <TouchableOpacity style={styles.executorBox}>
                  <Text style={{ fontSize: 14 }}>Executor</Text>
                  <Ionicons name="chevron-down" size={18} color="#444" />
                </TouchableOpacity>
              </View>

              {/* Price */}
              <Text style={styles.priceText}>
                Price:{" "}
                <Text style={styles.priceValue}>{s.price.toLocaleString()} đ</Text>
              </Text>
            </>
          )}
        </View>
      ))}

      {/* Note */}
      <Text style={styles.label}>Note</Text>
      <TextInput
        style={styles.input}
        placeholder="Optional"
        value={note}
        onChangeText={setNote}
      />

      {/* Summary button */}
      <TouchableOpacity style={styles.summaryBtn} onPress={handleAdd}>
        <Text style={styles.summaryBtnText}>
          See summary: ({total.toLocaleString()} đ)
        </Text>
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

/* -------------------- STYLE -------------------- */

const styles = StyleSheet.create({
  container: { flex: 1 },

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

  label: {
    fontSize: 16,
    marginTop: 20,
    marginLeft: 20,
    marginBottom: 6,
  },

  dropdown: {
    marginHorizontal: 20,
    borderWidth: 1,
    borderColor: "#888",
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 50,
  },

  /* SERVICE ITEM */
  serviceItem: {
    marginHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  serviceHeader: {
    flexDirection: "row",
    alignItems: "center",
  },

  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: "#bf235c",
    marginRight: 10,
  },

  circleActive: {
    backgroundColor: "#bf235c",
  },

  serviceName: {
    fontSize: 16,
    color: "#333",
    fontWeight: "600",
  },

  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },

  qtyBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#bbb",
    borderRadius: 8,
    overflow: "hidden",
  },

  qtyBtn: {
    width: 40,
    height: 40,
    backgroundColor: "#f4f4f4",
    justifyContent: "center",
    alignItems: "center",
  },

  qtyBtnText: {
    fontSize: 20,
    fontWeight: "bold",
  },

  qtyNumber: {
    width: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  qtyNumberText: {
    fontSize: 16,
    fontWeight: "600",
  },

  executorBox: {
    marginLeft: 15,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    height: 40,
    paddingHorizontal: 12,
    width: 140,
    justifyContent: "space-between",
  },

  priceText: {
    marginTop: 6,
    fontSize: 14,
    color: "#444",
  },

  priceValue: {
    fontWeight: "bold",
    fontSize: 15,
    color: "#bf235c",
  },

  input: {
    borderWidth: 1,
    borderColor: "#999",
    borderRadius: 8,
    padding: 10,
    marginHorizontal: 20,
  },

  summaryBtn: {
    backgroundColor: "#bf235c",
    marginHorizontal: 20,
    marginTop: 30,
    padding: 14,
    borderRadius: 8,
    alignItems: "center",
  },

  summaryBtnText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});

