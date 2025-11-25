import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/Login';
import HomeScreen from '../screens/Home';
import ServiceDetail from "../screens/ServiceDetail";
import AddService from '../screens/AddService';
import EditService from '../screens/EditService';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Login">
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                    options={{ title: 'Login' }}
                />
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                    options={{ title: 'Home' }}
                />
                <Stack.Screen
                    name="AddService"
                    component={AddService}
                    options={{title: 'Service detail'}}
                />
                <Stack.Screen 
                    name="ServiceDetail" 
                    component={ServiceDetail} 
                    options={{ title: 'Service Detail' }} 
                />
                <Stack.Screen 
                    name="EditService" 
                    component={EditService} 
                    options={{ title: 'Edit Service' }} 
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}                    