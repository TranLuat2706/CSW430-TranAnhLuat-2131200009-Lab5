import React, { useState, useLayoutEffect } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import api from "../api/Api";
import { Ionicons } from "@expo/vector-icons";
import { getToken } from "../utils/storage";

export default function AddService({ navigation }) {
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");

    useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);
    const handleAddService = async () => {
        if (!name.trim() || !price.trim()) {
            Alert.alert("Error", "Name and price are required");
            return;
        }

        try {
            const token = await getToken();
            await api.post(
                "/services",
                { name, price },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            Alert.alert("Success", "Service added!");
            navigation.goBack();
        } catch (error) {
            console.error("Add service error:", error);
            Alert.alert("Error", error.message || "Failed to add service");
        }
    };

    return (
        <View style={styles.container}>
          <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={28} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Add Service</Text>
          <View style={{ width: 40 }} /> 
          </View>
            <TextInput
                style={styles.input}
                placeholder="Service Name"
                value={name}
                onChangeText={setName}
            />
            <TextInput
                style={styles.input}
                placeholder="Price"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
            />
            <TouchableOpacity style={styles.button} onPress={handleAddService}>
                <Text style={styles.buttonText}>Add Service</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#fff" },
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
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        marginTop: 10,
        marginLeft: 10,
        marginRight: 10
    },
    button: {
        backgroundColor: "#bf235cff",
        padding: 14,
        borderRadius: 8,
        margin: 20,
        alignItems: "center",
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
