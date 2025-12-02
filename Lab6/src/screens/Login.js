import React, {useState, useLayoutEffect} from 'react';
import { View, TouchableOpacity, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, TextInput, Text, StyleSheet } from 'react-native';
import { loginRequest } from '../api/Api';
import { Ionicons } from "@expo/vector-icons";
import { saveToken } from '../utils/storage';

export default function LoginScreen({ navigation }) {
    const [phone, setPhone] = useState('0373007856');
    const [password, setPassword] = useState('123');
    const [loading, setLoading] = useState(false);

    useLayoutEffect(() => {
    navigation.setOptions({
      headerShown: false,
    });
  }, [navigation]);

    const handleLogin = async () => {
        if (!phone.trim() || !password.trim()) {
            Alert.alert('Error', 'Phone and password cannot be empty');
            return;
        }

        setLoading(true);
        try {
            const data = await loginRequest(phone, password);
            const token = data?.token || data?.accessToken || data?.data?.token || data?.access_token || JSON.stringify(data);
            if (!token) {
                throw new Error('No token received from server');
            }

            const ok = await saveToken(typeof token === 'string' ? token : JSON.stringify(token));
            if (!ok) {
                throw new Error('Failed to save token');
            }

            navigation.replace("Main");
        }
        catch (error) {
            console.error('Login error:', error);
            Alert.alert('Login Failed', error.message || 'An unexpected error occurred');
        }
        finally {
            setLoading(false);
        } 
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.select({ ios: 'padding', android: undefined })}
        >
            <View style={styles.header}>
              <Text style={styles.headerTitle}>Login</Text>
              <View style={{ width: 40 }} /> 
            </View>
            <View style={styles.card}>
                <Text style={styles.title}>Login</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Phone"
                    keyboardType="phone-pad"
                    value={phone}
                    onChangeText={setPhone}
                    autoCapitalize="none"
                    editable={!loading}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                    editable={!loading}
                />
                <TouchableOpacity
                    style={styles.button}
                    onPress={handleLogin}
                    disabled={loading}
                >
                    {loading ? <ActivityIndicator color= '#bf235cff'/> : <Text style={styles.buttonText}>Login</Text>}
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f6f7fb' },
  header: {
    backgroundColor: "#bf235c",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 15,
    paddingTop: 50,
    paddingBottom: 16,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 20,
    paddingLeft: 5,
    fontWeight: "bold",
  },
  card: { width: '90%', margin: 20, marginTop: 200, padding: 20, borderRadius: 12, backgroundColor: '#fff', elevation: 3 },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center',color: '#e01b5dff' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 12,
  },
  button: {
    marginTop: 18,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#e01b5dff',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});