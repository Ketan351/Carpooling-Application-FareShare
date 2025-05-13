import { StyleSheet, SafeAreaView, TouchableOpacity, View, Text, Image, FlatList, Modal, ActivityIndicator, Alert } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SHARED, COLORS } from '../../styles/global.jsx';
import { LinearGradient } from 'expo-linear-gradient';
import { auth } from '../../firebaseConfig.js';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Feather } from '@expo/vector-icons';

export default function RideStatus() {
  const router = useRouter();
  const { rideID } = useLocalSearchParams();

  const [user, setUser] = useState(null);
  const [ride, setRide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [giveUpModalVisible, setGiveUpModalVisible] = useState(false);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (current) => setUser(current));
    return unsubscribe;
  }, []);

  // Fetch ride details
  useEffect(() => {
    if (!user || !rideID) {
      setLoading(false);
      return;
    }
    (async () => {
      setLoading(true);
      try {
        const token = await user.getIdToken();
        const res = await fetch(`http://localhost:5000/api/rides/${rideID}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!res.ok) throw new Error(`Server responded ${res.status}`);
        const data = await res.json();
        setRide(data);
      } catch (err) {
        console.error('Failed to fetch ride:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [user, rideID]);

  // Give up seat
  const handleGiveUpSeat = async () => {
    setGiveUpModalVisible(false);
    try {
      const token = await user.getIdToken();
      const res = await fetch(`http://localhost:5000/api/rides/${rideID}/unbook`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      router.replace('/');
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'Something went wrong while giving up your seat.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={SHARED.container}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </SafeAreaView>
    );
  }

  if (error || !ride) {
    return (
      <SafeAreaView style={SHARED.container}>
        <Text style={styles.errorText}>{error ?? 'Ride not found.'}</Text>
      </SafeAreaView>
    );
  }

  // Status color mapping
  let statusColor = 'rgba(255,209,102,0.77)';
  switch (ride.status.toLowerCase()) {
    case 'ongoing': statusColor = 'rgba(131,56,236,0.3)'; break;
    case 'completed': statusColor = 'rgba(6,214,160,0.3)'; break;
    case 'cancelled': statusColor = 'rgba(239,71,111,0.3)'; break;
  }

  return (
    <SafeAreaView style={SHARED.container}>
      <LinearGradient colors={[ '#af96ff', '#FFFFFF' ]} style={{ flex: 1 }}>
        {/* Header */}
        <TouchableOpacity onPress={() => router.push('/')}> 
          <View style={SHARED.header}>
            <Image
              source={require('@/assets/images/fareshare/logo.png')}
              style={SHARED.logoImage}
            />
            <Text style={SHARED.logoText}>FareShare</Text>
            <View style={styles.headerRight}>
              {user ? (
                <>
                  <Text style={styles.userEmail}>{user.email.split('@')[0]}</Text>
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

        {/* Ride + Driver Details */}
        <FlatList
          ListHeaderComponent={() => (
            <>
              <View style={styles.titleSection}>
                <Text style={styles.title}>Ride Details</Text>
              </View>

              <View style={styles.hostDetails}>
                <Image
                  source={require('@/assets/images/fareshare/default_icon.png')}
                  style={styles.driverImage}
                />
                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>
                    {ride.driverID?.userID
                      ? `${ride.driverID.userID.firstName} ${ride.driverID.userID.lastName}`
                      : 'Unknown Driver'}
                  </Text>
                  <Text style={styles.meta}>Car: {ride.driverID?.carName ?? '–'}</Text>
                  <Text style={styles.meta}>
                    Rating: {ride.driverID?.reviewScoreDriver ?? '–'} ⭐ ({ride.driverID?.totalReviews ?? 0}) 
                  </Text>
                </View>
              </View>

              <View style={[styles.rideDetailsSection, { backgroundColor: statusColor }]}> 
                <Text style={styles.status}>Status: {ride.status}</Text>
                <View style={styles.detailsRow}>
                  <View style={styles.detailsLeft}>
                    <Text style={styles.route}>From: {ride.from} ➔ To: {ride.to}</Text>
                    <Text style={styles.meta}>Date & Time:</Text>
                    <Text style={styles.metaSecondary}>{new Date(ride.dateTime).toLocaleString()}</Text>
                  </View>
                  <View style={styles.detailsRight}>
                    <View style={styles.highlightRow}>
                      <View style={styles.highlightBox}>
                        <Text style={styles.highlightLabel}>NZ$</Text>
                        <Text style={styles.highlightValue}>{ride.cost}</Text>
                      </View>
                      <View style={styles.highlightBox}>
                        <Text style={styles.highlightLabel}>Seats</Text>
                        <Text style={styles.highlightValue}>{ride.seats}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
              <Text style={styles.passengerTitle}>Passenger Details</Text>
            </>
          )}
          data={ride.passengers}
          keyExtractor={item => item.userID._id.toString()}
          renderItem={({ item }) => (
            <View style={styles.passengerCard}>
              <Image
                source={require('@/assets/images/fareshare/logo.png')}
                style={styles.passengerImage}
              />
              <Text style={styles.passengerName}>{item.userID.firstName} {item.userID.lastName}</Text>
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 100 }}
        />

        {/* Give-Up / Back Button */}
        {ride.status !== 'completed' ? (
          <TouchableOpacity style={styles.cancelButton} onPress={() => setGiveUpModalVisible(true)}>
            <Text style={styles.cancelText}>Give up Seat</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={[styles.cancelButton, { backgroundColor: '#06D6A0' }]} onPress={() => router.push('/')}> 
            <Text style={styles.cancelText}>Back to Home</Text>
          </TouchableOpacity>
        )}

        {/* Confirmation Modal */}
        <Modal visible={giveUpModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.modalBackdrop} onPress={() => setGiveUpModalVisible(false)} />
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Give Up Seat</Text>
              <Text style={styles.modalMessage}>Are you sure you want to give up your seat?</Text>
              <TouchableOpacity style={styles.confirmButton} onPress={handleGiveUpSeat}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 12
  },
  userEmail: {
    color: '#fff', fontWeight: 'bold', marginRight: 4
  },
  errorText: {
    textAlign: 'center', marginTop: 50, color: COLORS.danger, fontSize: 16
  },
  titleSection: {
    marginTop: 1, padding: 16, backgroundColor: '#8338EC'
  },
  title: {
    fontSize: 24, fontWeight: 'bold', color: '#fff'
  },
  hostDetails: {
    flexDirection: 'row', padding: 16, borderBottomWidth: 1, borderColor: '#ccc', backgroundColor: '#f3f3f3', alignItems: 'center'
  },
  driverImage: {
    width: 70, height: 70, borderRadius: 35, backgroundColor: '#fff'
  },
  driverInfo: {
    marginLeft: 12
  },
  driverName: {
    fontSize: 20, fontWeight: 'bold', marginBottom: 4
  },
  meta: {
    fontSize: 14, color: '#555', marginBottom: 2
  },
  rideDetailsSection: {
    margin: 16, padding: 20, borderRadius: 12, backgroundColor: '#fff', elevation: 4, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4
  },
  status: {
    fontSize: 20, fontWeight: '700', textAlign: 'center', color: '#333', marginBottom: 16, textTransform: 'capitalize'
  },
  detailsRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start'
  },
  detailsLeft: {
    flex: 2
  },
  detailsRight: {
    flex: 1, alignItems: 'flex-end', justifyContent: 'space-between'
  },
  route: {
    fontSize: 18, fontWeight: '600', color: '#000', marginBottom: 8
  },
  metaSecondary: {
    fontSize: 15, color: '#333', fontWeight: '500'
  },
  highlightRow: {
    flexDirection: 'row', gap: 20
  },
  highlightBox: {
    marginBottom: 12, alignItems: 'center'
  },
  highlightLabel: {
    fontSize: 13, color: '#333'
  },
  highlightValue: {
    fontSize: 26, fontWeight: 'bold', color: '#000'
  },
  passengerTitle: {
    fontSize: 20, fontWeight: 'bold', marginBottom: 8, marginHorizontal: 16
  },
  passengerCard: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 10, marginHorizontal: 16, backgroundColor: '#f8f8f8', padding: 10, borderRadius: 10
  },
  passengerImage: {
    width: 40, height: 40, borderRadius: 20, marginRight: 10
  },
  passengerName: {
    fontSize: 16
  },
  cancelButton: {
    position: 'absolute', bottom: 20, left: 16, right: 16, backgroundColor: '#8338EC', paddingVertical: 14, borderRadius: 10, alignItems: 'center'
  },
  cancelText: {
    color: '#fff', fontSize: 16, fontWeight: 'bold'
  },
  modalOverlay: {
    flex: 1, justifyContent: 'center', alignItems: 'center'
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalContent: {
    width: '80%', backgroundColor: '#fff', padding: 20, borderRadius: 10
  },
  modalTitle: {
    fontSize: 18, fontWeight: 'bold', marginBottom: 12, textAlign: 'center'
  },
  modalMessage: {
    fontSize: 16, textAlign: 'center', marginBottom: 12
  },
  confirmButton: {
    padding: 10, borderRadius: 5, alignItems: 'center', backgroundColor: '#EF476F'
  },
  confirmText: {
    color: '#fff', fontWeight: 'bold', fontSize: 16
  }
});
