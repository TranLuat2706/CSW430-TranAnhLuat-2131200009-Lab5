import React, {useLayoutEffect} from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { deleteCustomer } from "../api/Api";
import { Ionicons } from "@expo/vector-icons";

export default function DeleteCustomer({ route, navigation }) {
    const { customerId } = route.params;

    useLayoutEffect(() => {
      navigation.setOptions({
        headerShown: false,
      });
    }, [navigation]);

    const handleDelete = async () => {
        try {
            await deleteCustomer(customerId);
            Alert.alert("Deleted", "Customer deleted successfully");
            navigation.navigate("Customer");
        } catch (err) {
            Alert.alert("Error", "Cannot delete customer");
        }
    };

    return (
        <View style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Delete Customer</Text>
            <View style={{ width: 40 }} /> 
          </View>
            <Text style={styles.warning}>Are you sure you want to delete?</Text>

            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                <Text style={styles.btnText}>Yes, Delete</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
                <Text style={styles.btnText}>Cancel</Text>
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
    warning: { fontSize: 18, marginBottom: 30, marginTop: 100, textAlign: "center" },
    deleteBtn: {
        backgroundColor: "#bf235cff",
        padding: 15,
        margin: 20,
        borderRadius: 8,
        alignItems: "center",
    },
    cancelBtn: {
        marginTop: 12,
        backgroundColor: "gray",
        padding: 15,
        margin: 20,
        borderRadius: 8,
        alignItems: "center",
    },
    btnText: { color: "white", fontWeight: "bold" }
});
