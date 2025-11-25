import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from "react-native";
import api from "../api/Api";
import { getToken } from "../utils/storage";

type Service = {
  _id: string;
  name: string;
  price: number;
  creator?: string;
  createdAt?: string;
  updatedAt?: string;
};

export default function ServiceDetail({ route, navigation }) {
  
    const { serviceId } = route.params;
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchDetail = async () => {
        try {
            const token = await getToken();
            const res = await api.get(`/services/${serviceId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setService(res.data);
        } catch (error) {
            Alert.alert("Error", "Failed to load service detail");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        Alert.alert(
            "Warning",
            "Are you sure you want to remove this service? This operation cannot be returned",
            [
                {
                    text: "DELETE",
                    onPress: async () => {
                        try {
                            const token = await getToken();
                            await api.delete(`/services/${serviceId}`, {
                                headers: { Authorization: `Bearer ${token}` },
                            });

                            Alert.alert("Deleted", "Service has been deleted");
                            navigation.navigate("Home");
                        } catch (error) {
                            Alert.alert("Error", "Failed to delete service");
                        }
                    },
                    style: "destructive",
                },
                {
                    text: "CANCEL",
                    style: "cancel",
                },
            ],
            { cancelable: true }
        );
    };

    const formatDate = (value?: string) => {
    if (!value) return "N/A";
    try {
        return new Date(value).toLocaleString("vi-VN");
    } catch {
        return "N/A";
    }
    };

    useEffect(() => {
        fetchDetail();
    }, []);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

    return (
        <View style={styles.container}>

            <Text style={styles.label}>
                <Text style={styles.bold}>Service name: </Text>
                {service?.name || "N/A"}
            </Text>

            <Text style={styles.label}>
                <Text style={styles.bold}>Price: </Text>
                {service?.price ? `${service.price} đ` : "N/A"}
            </Text>

            <Text style={styles.label}>
                <Text style={styles.bold}>Creator: </Text>
                {service?.creator || "Unknown"}
            </Text>

            <Text style={styles.label}>
                <Text style={styles.bold}>Time: </Text>
                {formatDate(service?.createdAt)}
            </Text>

            <Text style={styles.label}>
                <Text style={styles.bold}>Final update: </Text>
                {formatDate(service?.updatedAt)}
            </Text>

            <View style={styles.buttons}>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => navigation.navigate("EditService", { service })}
                >
                    <Text style={styles.btnText}>Edit</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
                    <Text style={styles.btnText}>Delete</Text>
                </TouchableOpacity>
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20 },
    label: {
        fontSize: 16,
        marginBottom: 10,
        color: "#333",
        lineHeight: 22,
    },
    bold: {
        fontWeight: "bold",
    },
    buttons: {
        flexDirection: "row",
        justifyContent: "space-between",
        marginTop: 30,
    },
    editBtn: {
        backgroundColor: "#2196F3",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        flex: 1,
        marginRight: 10,
        alignItems: "center",
    },
    deleteBtn: {
        backgroundColor: "#bf235cff",
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 8,
        flex: 1,
        marginLeft: 10,
        alignItems: "center",
    },
    btnText: {
        color: "#fff",
        fontWeight: "bold",
        fontSize: 16,
    },
});
