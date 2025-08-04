import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';
import { useNavigation } from '@react-navigation/native';

const LoginScreen = () => {
  const navigation = useNavigation();
  const [loginType, setLoginType] = useState('email');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    try {
      if (loginType === 'email') {
        const userCredential = await auth().signInWithEmailAndPassword(email, password);
        const userDoc = await firestore().collection('users').doc(userCredential.user.uid).get();
        const userData = userDoc.data();

        if (userData.role === 'lead') {
          navigation.navigate('LeadDashboard');
        } else {
          navigation.navigate('Dashboard');
        }
      } else {
        const snapshot = await firestore()
          .collection('users')
          .where('username', '==', username)
          .get();

        if (snapshot.empty) throw new Error('اسم المستخدم غير صحيح');
        const userData = snapshot.docs[0].data();

        if (userData.password !== password) throw new Error('كلمة المرور غير صحيحة');

        if (userData.role === 'regular' || userData.role === 'senior') {
          navigation.navigate('Dashboard');
        } else {
          Alert.alert('خطأ', 'الحساب غير مصرح له بالدخول');
        }
      }
    } catch (err) {
      Alert.alert('خطأ في تسجيل الدخول', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>تسجيل الدخول</Text>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, loginType === 'email' && styles.activeTab]}
          onPress={() => setLoginType('email')}
        >
          <Text style={styles.tabText}>مسؤول</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, loginType === 'username' && styles.activeTab]}
          onPress={() => setLoginType('username')}
        >
          <Text style={styles.tabText}>صيدلي</Text>
        </TouchableOpacity>
      </View>

      {loginType === 'email' ? (
        <TextInput
          style={styles.input}
          placeholder="البريد الإلكتروني"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />
      ) : (
        <TextInput
          style={styles.input}
          placeholder="اسم المستخدم"
          value={username}
          onChangeText={setUsername}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="كلمة المرور"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      {loading ? (
        <ActivityIndicator size="large" color="#6C3EFF" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleLogin}>
          <Text style={styles.buttonText}>دخول</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => navigation.navigate('SignUp')}>
        <Text style={styles.link}>إنشاء حساب جديد</Text>
      </TouchableOpacity>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 24, textAlign: 'center' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    backgroundColor: '#f5f5f5',
  },
  button: {
    backgroundColor: '#6C3EFF',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#6C3EFF', marginTop: 16, textAlign: 'center', fontWeight: 'bold' },
  tabContainer: { flexDirection: 'row', justifyContent: 'center', marginBottom: 16 },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 6,
    borderRadius: 20,
    backgroundColor: '#eee',
  },
  activeTab: { backgroundColor: '#6C3EFF' },
  tabText: { color: '#fff', fontWeight: 'bold' },
});
