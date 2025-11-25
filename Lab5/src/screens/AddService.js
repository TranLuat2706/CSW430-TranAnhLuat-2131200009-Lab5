import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function AddService({ navigation }) {
    const [name, setName] = useState("");
    const [price, setPrice] = useState("");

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
    container: { flex: 1, padding: 20, backgroundColor: "#fff" },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
    },
    button: {
        backgroundColor: "#bf235cff",
        padding: 14,
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
