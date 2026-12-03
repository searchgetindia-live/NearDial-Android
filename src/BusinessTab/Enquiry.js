import { View, Text, StyleSheet } from 'react-native';
import React from 'react';

export default function Enquiry() {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>
        For any further enquiry or issues, drop us a mail. We'll get it sorted!
      </Text>

      <Text style={styles.email}>
        mail.searchgetindia@gmail.com
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,                     
    justifyContent: 'center',   
    alignItems: 'center',       
    backgroundColor: '#fff',    
    padding: 20,
  },
  message: {
    fontSize: 16,
    color: '#444',
    textAlign: 'center',
    marginBottom: 10,
  },
  email: {
    fontSize: 16,
    color: '#1e8742',
    fontWeight: '600',
    textAlign: 'center',
  },
});
