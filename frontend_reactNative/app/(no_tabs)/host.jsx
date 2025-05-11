import { StyleSheet, SafeAreaView, TouchableOpacity, View, Text, Image, TextInput, Platform, ScrollView, Modal, Switch, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SHARED, COLORS } from '../styles/global.jsx';
import { LinearGradient } from 'expo-linear-gradient';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Feather } from '@expo/vector-icons';

export default function HostList() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [cost, setCost] = useState('');
  const [seats, setSeats] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [prioritizeGroups, setPrioritizeGroups] = useState(false);
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe(); // Clean up on unmount
  }, []);

  const handleSubmit = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Not logged in", "Please log in to host a ride.");
        return;
      }

      const token = await user.getIdToken();

      const rideData = {
        from,
        to,
        seats: parseInt(seats),
        cost: parseFloat(cost),
        dateTime: date.toISOString(),
        prioritizeGroups,
      };

      const res = await fetch('http://localhost:5000/api/rides', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`, // Pass token for backend to decode UID
        },
        body: JSON.stringify(rideData),
      });

      const result = await res.json();

      if (!res.ok) {
        console.error("Ride creation failed:", result);
        Alert.alert('Failed', result.message || 'Something went wrong');
        return;
      }

      console.log("Ride Created:", result);
      Alert.alert("Success", "Your ride was hosted successfully!");
      router.replace('/'); // or navigate elsewhere
    } catch (err) {
      console.error("Ride creation error:", err);
      Alert.alert('Error', err.message || 'Something went wrong');
    }
  };

  const onChangeDate = (event, selectedDate) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const current = new Date(date);
      current.setFullYear(selectedDate.getFullYear());
      current.setMonth(selectedDate.getMonth());
      current.setDate(selectedDate.getDate());
      setDate(current);
    }
  };

  const onChangeTime = (event, selectedTime) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const current = new Date(date);
      current.setHours(selectedTime.getHours());
      current.setMinutes(selectedTime.getMinutes());
      setDate(current);
    }
  };

  return (
    <SafeAreaView style={SHARED.container}>
      <LinearGradient
        colors={['#ffb8b8', '#FFFFFF']}
        style={{ flex: 1 }}
      >
        <TouchableOpacity onPress={() => router.push('/')}> 
          <View style={SHARED.header}>
          <Image source={require('@/assets/images/fareshare/logo.png')} style={SHARED.logoImage} />
          <Text style={SHARED.logoText}>FareShare</Text>

          <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {user ? (
              <>
                  <Text style={{ color: '#fff', fontWeight: 'bold', marginRight: 4 }}>
                  {user.email.split('@')[0]}
                  </Text>
                  <TouchableOpacity onPress={() => signOut(auth)}>
                  <Feather name="log-out" size={22} color="black" />
                  </TouchableOpacity>
              </>
              ) : (
              <>
                  <TouchableOpacity onPress={() => router.push('/login')}>
                  <Feather name="log-in" size={22} color="black" />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => router.push('/register')}>
                  <Feather name="user-plus" size={22} color="black" />
                  </TouchableOpacity>
              </>
              )}
          </View>
      </View>
        </TouchableOpacity>

        <View style={styles.content}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.titleSection}>
              <Text style={styles.title}>Ready to Host?</Text>
            </View>

            <View style={styles.form}>
              <TextInput
                style={styles.input}
                placeholder="From (Origin)"
                value={from}
                onChangeText={setFrom}
              />
              <TextInput
                style={styles.input}
                placeholder="To (Destination)"
                value={to}
                onChangeText={setTo}
              />
              <TextInput
                style={styles.input}
                placeholder="No. of seats"
                value={seats}
                onChangeText={setSeats}
                keyboardType="numeric"
              />
              <TextInput
                style={styles.input}
                placeholder="Cost per seat"
                value={cost}
                onChangeText={setCost}
                keyboardType="numeric"
              />

              <View style={styles.dateTimeContainer}>
                <View style={styles.smallInputGroup}>
                  <Text style={styles.label}>Date:</Text>
                  {Platform.OS === 'web' ? (
                    <input
                      type="date"
                      value={date.toLocaleDateString('en-CA')}
                      onChange={(e) => setDate(new Date(e.target.value))}
                      style={styles.smallInput}
                    />
                  ) : (
                    <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.smallInput}>
                      <Text>{date.toLocaleDateString()}</Text>
                    </TouchableOpacity>
                  )}
                  {showDatePicker && (
                    <DateTimePicker
                      value={date}
                      mode="date"
                      display="default"
                      onChange={onChangeDate}
                    />
                  )}
                </View>
                <View style={styles.smallInputGroup}>
                  <Text style={styles.label}>Time:</Text>
                  {Platform.OS === 'web' ? (
                    <input
                      type="time"
                      value={`${date.getHours().toString().padStart(2,'0')}:${date.getMinutes().toString().padStart(2,'0')}`}
                      onChange={(e) => {
                        const [h, m] = e.target.value.split(':').map(Number);
                        const d = new Date(date);
                        d.setHours(h);
                        d.setMinutes(m);
                        setDate(d);
                      }}
                      style={styles.smallInput}
                    />
                  ) : (
                    <TouchableOpacity onPress={() => setShowTimePicker(true)} style={styles.smallInput}>
                      <Text>{date.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</Text>
                    </TouchableOpacity>
                  )}
                  {showTimePicker && (
                    <DateTimePicker
                      value={date}
                      mode="time"
                      is24Hour={false}
                      display="default"
                      onChange={onChangeTime}
                    />
                  )}
                </View>
              </View>

              {/* Prioritize Groups Toggle */}
              <View style={styles.toggleContainer}>
                <Text style={styles.toggleLabel}>Prioritize Groups</Text>
                <Switch
                  value={prioritizeGroups}
                  onValueChange={setPrioritizeGroups}
                  trackColor={{ false: '#767577', true: '#0BC2DE' }}
                  thumbColor={prioritizeGroups ? '#06D6A0' : '#f4f3f4'}
                />
              </View>
            </View>
          </ScrollView>

          <TouchableOpacity style={styles.submitButton} onPress={() => setConfirmVisible(true)}>
            <Text style={styles.submitButtonText}>Create Ride</Text>
          </TouchableOpacity>
        </View>

        {/* Confirmation Modal */}
        <Modal visible={confirmVisible} transparent animationType="fade">
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Confirm Ride</Text>
              <Text style={styles.modalMessage}>Are you sure you want to create this ride?</Text>
              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.modalButton} onPress={() => setConfirmVisible(false)}>
                  <Text style={{fontSize:20}}>No</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalButton, styles.modalConfirmButton]} onPress={handleSubmit}>
                  <Text style={styles.modalConfirmText}>Yes</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
    content: { 
        flex: 1, 
        justifyContent: 'space-between' 
    },
    scrollContent: { 
        paddingHorizontal: 16, 
        paddingTop: 20 
    },
    titleSection: { 
        marginBottom: 20, 
        backgroundColor: '#EF476F', 
        padding: 20, 
        borderRadius: 10 
    },
    title: { 
        fontSize: 24, 
        fontWeight: 'bold', 
        color: '#fff', 
    },
    form: {},
    input: { 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 8, 
        padding: 12, 
        marginBottom: 12,
        backgroundColor: '#fff',
    },
    dateTimeContainer: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        marginBottom: 20 
    },
    smallInputGroup: { 
        flex: 1, 
        marginHorizontal: 5 
    },
    label: { 
        fontWeight: 'bold', 
        marginBottom: 5 
    },
    smallInput: { 
        borderWidth: 1, 
        borderColor: '#ccc', 
        borderRadius: 8, 
        padding: 12, 
        justifyContent: 'center' 
    },
    toggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 12,
        paddingHorizontal: 16,
    },
        toggleLabel: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    submitButton: { 
        backgroundColor: '#EF476F', 
        paddingVertical: 14, 
        borderRadius: 8, 
        alignItems: 'center', 
        margin: 16 
    },
    submitButtonText: { 
        color: '#fff', 
        fontWeight: 'bold', 
        fontSize: 16 
    },
    modalContainer: { 
        flex: 1, 
        justifyContent: 'center', 
        alignItems: 'center', 
        backgroundColor: 'rgba(0,0,0,0.5)' 
    },
    modalContent: { 
        width: '80%', 
        backgroundColor: '#fff', 
        padding: 20, 
        borderRadius: 10 
    },
    modalTitle: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        marginBottom: 10 
    },
    modalMessage: { 
        fontSize: 16 
    },
    modalButtons: { 
        flexDirection: 'row', 
        justifyContent: 'flex-end', 
        marginTop: 20,
    },
    modalButton: { 
        paddingHorizontal: 30,
        paddingVertical: 15,
    },
    modalConfirmButton: { 
        marginLeft: 10, 
        backgroundColor: '#0BC2DE', 
        borderRadius: 5,
    },
    modalConfirmText: { 
        color: '#fff',
        fontSize: 20,
    },
});
