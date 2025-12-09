import React, { useState, useLayoutEffect } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import api from "../api/Api";
import { Ionicons } from "@expo/vector-icons";
import { getToken } from "../utils/storage";

export default function AddCustomer({ navigation }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

  const handleAdd = async () => {
  if (!name || !phone)
    return Alert.alert("Error", "Please fill all fields");

  try {
    const token = await getToken();
    console.log("TOKEN >>>", token);

    const res = await api.post(
      "/customers",
      { name, phone },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        }
      }
    );

    Alert.alert("Success", "Customer added!");
    navigation.goBack();

  } catch (e) {
    console.log("ADD ERROR >>>", e.response?.data || e.message);
    Alert.alert("Error", e.response?.data?.message || "Failed to add customer");
  }
};

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={28} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Add Customer</Text>
        <View style={{ width: 40 }} /> 
      </View>
      <Text style={styles.label}>Customer Name *</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} />

      <Text style={styles.label}>Phone *</Text>
      <TextInput style={styles.input} value={phone} onChangeText={setPhone} keyboardType="number-pad" />

      <TouchableOpacity style={styles.btn} onPress={handleAdd}>
        <Text style={styles.btnText}>Add Customer</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1},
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
  label: { fontSize: 16, marginTop: 20, padding:10 },
  input: {
    borderWidth: 1,
    borderColor: "#888",
    padding: 10,
    borderRadius: 8,
    marginTop: 5,
    marginLeft: 10,
    marginRight: 10
  },
  btn: {
    backgroundColor: "#bf235cff",
    padding: 12,
    margin: 20,
    borderRadius: 8,
    marginTop: 30,
    alignItems: "center"
  },
  btnText: { color: "white", fontWeight: "bold" }
});
