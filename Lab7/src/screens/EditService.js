import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert } from "react-native";
import api from "../api/Api";
import { getToken } from "../utils/storage";

export default function EditService({ route, navigation }) {
    const { service } = route.params;

    const [name, setName] = useState(service.name);
    const [price, setPrice] = useState(service.price.toString());

    const handleSave = async () => {
        try {
            const token = await getToken();
            await api.put(
                `/services/${service._id}`,
                { name, price },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            Alert.alert("Updated", "Service updated successfully");
            navigation.goBack();
        } catch (error) {
            Alert.alert("Error", "Failed to update service");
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
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
            />

            <TouchableOpacity style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>Save Changes</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
    },
    button: {
        padding: 14,
        backgroundColor: "#2d6cdf",
        borderRadius: 8,
        alignItems: "center",
    },
    buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});
