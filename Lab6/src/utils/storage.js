import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = 'KAMI_TOKEN';

export const saveToken = async (token) => {
    try {
        await AsyncStorage.setItem(TOKEN_KEY, token);
        return true;
    } catch (error) {
        console.error('Error saving token:', error);
        return false;
    }
};

export const getToken = async () => {
    try {
        return await AsyncStorage.getItem(TOKEN_KEY);
    } catch (error) {
        console.error('Error retrieving token:', error);
        return null;
    }
};

export const removeToken = async () => {
    try {
        await AsyncStorage.removeItem(TOKEN_KEY);
    } catch(error) {
        console.error('Error removing token:', error);
    }
};