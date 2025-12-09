import React, { useState, useLayoutEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { updateCustomer } from "../api/Api";
import { Ionicons } from "@expo/vector-icons";

export default function EditCustomer({ route, navigation }) {
    const { customer } = route.params;

    const [name, setName] = useState(customer.name);
    const [phone, setPhone] = useState(customer.phone);

    useLayoutEffect(() => {
      navigation.setOptions({
        headerShown: false,
      });
    }, [navigation]);

    const handleSave = async () => {
        try {
            await updateCustomer(customer._id, { name, phone });
            Alert.alert("Success", "Customer updated");
            navigation.goBack();
        } catch (err) {
            Alert.alert("Error", "Update failed");
        }
    };

    return (
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Customer</Text>
            <View style={{ width: 40 }} /> 
          </View>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} />

            <Text style={styles.label}>Phone</Text>
            <TextInput style={styles.input} value={phone} onChangeText={setPhone} />

            <TouchableOpacity style={styles.btn} onPress={handleSave}>
                <Text style={styles.btnText}>Update</Text>
            </TouchableOpacity>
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
    label: { fontSize: 15, marginTop: 12 , marginLeft: 20, marginRight: 20},
    input: {
        borderWidth: 1,
        borderColor: "#ccc",
        padding: 10,
        borderRadius: 8,
        marginTop: 6,
        marginLeft: 20,
        marginRight: 20
    },
    btn: {
        marginTop: 30,
        backgroundColor: "#2196F3",
        padding: 14,
        borderRadius: 8,
        alignItems: "center",
        marginLeft: 20, 
        marginRight: 20
    },
    btnText: { color: "#fff", fontWeight: "bold" }
});
