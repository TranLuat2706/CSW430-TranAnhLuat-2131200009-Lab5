import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen from '../screens/Login';
import HomeScreen from '../screens/Home';
import ServiceDetail from "../screens/ServiceDetail";
import AddService from '../screens/AddService';
import EditService from '../screens/EditService';
import Customer from "../screens/Customer";
import AddCustomer from "../screens/AddCustomer";
import Transaction from "../screens/Transaction";
import TransactionDetail from "../screens/TransactionDetail";
import Setting from "../screens/Setting";
import BottomTabs from "./BottomTabs";
import CustomerDetail from "../screens/CustomerDetail";
import EditCustomer from "../screens/EditCustomer";
import DeleteCustomer from "../screens/DeleteCustomer";
import AddTransaction from "../screens/AddTransaction";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Login">
                <Stack.Screen
                    name="Login"
                    component={LoginScreen}
                />
                <Stack.Screen 
                    name="Main" 
                    component={BottomTabs}
                    options={{ headerShown: false }}
                />
                <Stack.Screen
                    name="Home"
                    component={HomeScreen}
                />
                <Stack.Screen
                    name="AddService"
                    component={AddService}
                />
                <Stack.Screen 
                    name="ServiceDetail" 
                    component={ServiceDetail} 
                />
                <Stack.Screen 
                    name="EditService" 
                    component={EditService} 
                />
                <Stack.Screen 
                    name="Customer" 
                    component={Customer} 
                />
                <Stack.Screen 
                    name="AddCustomer" 
                    component={AddCustomer} 
                />
                <Stack.Screen 
                    name="Transaction" 
                    component={Transaction} 
                />
                <Stack.Screen 
                    name="TransactionDetail" 
                    component={TransactionDetail} 
                />
                <Stack.Screen 
                    name="Setting" 
                    component={Setting} 
                />
                <Stack.Screen
                    name="CustomerDetail"
                    component={CustomerDetail}
                />
                <Stack.Screen
                    name="EditCustomer"
                    component={EditCustomer}
                />
                <Stack.Screen
                    name="DeleteCustomer"
                    component={DeleteCustomer}
                />
                <Stack.Screen
                    name="AddTransaction"
                    component={AddTransaction}
                />
            </Stack.Navigator>
        </NavigationContainer>
    );
}                    