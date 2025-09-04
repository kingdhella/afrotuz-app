// src/screens/listener.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AuthContext } from '../context/AuthContext'; // Import context


const ArtistScreen = () => {
    const { logout } = useContext(AuthContext); // Use logout from context

 return (
     <View style={styles.container}>
       <Text style={styles.text}>Artist Dashboard</Text>
       <Text>Welcome! Here you'll find your music.</Text>
       <View style={{ marginTop: 20 }}>
         <Button title="Logout" onPress={logout} />
       </View>
     </View>
   );
 };
 
 const styles = StyleSheet.create({
   container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
   text: { fontSize: 22, fontWeight: 'bold', marginBottom: 10 },
 });
 
 export default ArtistScreen;