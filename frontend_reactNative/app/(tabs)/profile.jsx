import { StyleSheet, SafeAreaView, TouchableOpacity, View, Text, Image, Alert, ScrollView, Modal, TextInput, Switch } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SHARED } from '../styles/global.jsx';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';

export default function Profile() {
  const router = useRouter();
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editLicense, setEditLicense] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null); 
  const [editProfilePhoto, setEditProfilePhoto] = useState(null);
  const [createGroupModalVisible, setCreateGroupModalVisible] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupColor, setNewGroupColor] = useState('#06D6A0');
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [addDriverModalVisible, setAddDriverModalVisible] = useState(false);
  const [licenseNo, setLicenseNo] = useState('');
  const [carName, setCarName] = useState('');
  const [seats, setSeats] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [editEmergencyContactModalVisible, setEditEmergencyContactModalVisible] = useState(false);
  const [newEmergencyPhone, setNewEmergencyPhone] = useState(emergencyPhone); 

  const refreshUserData = async () => {
    try {
      const token = await user.getIdToken(true); // Force refresh token
      const res = await fetch('http://localhost:5000/api/users/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setUserData(data);
    } catch (err) {
      console.error('Error refreshing user data:', err);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      (async () => {
        try {
          const token = await user.getIdToken();

          const res = await fetch('http://localhost:5000/api/users/me', {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });


          const data = await res.json();
          console.log(data);
          setUserData(data);
          setEditFirstName(data.firstName);
          setEditLastName(data.lastName);
          setEditLicense(data.licenseValidated);
          setEmergencyPhone(data.emergencyphone);

          
          if (data.driverInfo) {
            setLicenseNo(data.driverInfo.licenseNo || '');
            setCarName(data.driverInfo.carName || '');
            setSeats(data.driverInfo.seats || '');
          }
          if (data.profilePhoto) setProfilePhoto({ uri: data.profilePhoto });
        } catch (err) {
          console.error('Failed to fetch user data', err);
        }
      })();
    }
  }, [user]);

const updateEmergencyContact = async () => {
  if (!newEmergencyPhone || newEmergencyPhone === emergencyPhone) {
    Alert.alert('Please enter a valid emergency phone number or it is unchanged');
    return;
  }

  try {
    setIsUpdating(true);
    const token = await auth.currentUser.getIdToken(); // Get the ID token for authorization

    const res = await fetch('http://localhost:5000/api/users/me/emergencycontact', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({ emergencyContact: newEmergencyPhone }),
    });

    const data = await res.json();

    if (res.ok) {
      Alert.alert('Emergency contact updated successfully');
      setEmergencyPhone(newEmergencyPhone); // Update the local state
      setEditEmergencyContactModalVisible(false); // Close the modal
    } else {
      Alert.alert(data.message || 'Failed to update emergency contact');
    }
  } catch (err) {
    console.error('Error updating emergency contact:', err);
    Alert.alert('An error occurred. Please try again.');
  } finally {
    setIsUpdating(false);
  }
};


  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setEditProfilePhoto(uri);
    }
  };

  const handleAddDriver = async () => {
    if (!licenseNo || !carName || !seats) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      const token = await user.getIdToken();
      const res = await fetch('http://localhost:5000/api/drivers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          licenseNo,
          carName,
          seats: parseInt(seats, 10)
        })
      });

      if (!res.ok) throw new Error('Failed to add driver info');

      const result = await res.json();
      alert('Driver info added!');
      setAddDriverModalVisible(false);

      // Re-fetch profile or driver info if needed
      const updatedRes = await fetch('http://localhost:5000/api/users/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const updatedData = await updatedRes.json();
      setUserData(updatedData);
    } catch (err) {
      console.error(err);
      alert('Error submitting driver data');
    }
  };

  const handleCreateGroup = async () => {
  if (!newGroupName) {
    Alert.alert("Please provide a group name");
    return;
  }

  try {
    const token = await user.getIdToken();
    const res = await fetch('http://localhost:5000/api/groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        groupName: newGroupName,
        groupColor: newGroupColor,
        userUid: user.uid  
      }),
    });

    if (res.ok) {
      const newGroup = await res.json(); 
      const newGroupID = newGroup._id ;

      setCreateGroupModalVisible(false);
      setTimeout(() => {
        Alert.alert('Group created successfully');
      }, 100);

      if (newGroupID) {
        router.push(`groups/${newGroupID}`);
      } else {
        console.warn("Group created, but no group ID returned.");
      }
    } else {
      Alert.alert('Failed to create group');
    }
  } catch (err) {
    console.error('Error creating group : ', err);
    Alert.alert('Error creating group');
  }
};

  return (
    <SafeAreaView style={SHARED.container}>
      <LinearGradient colors={['#fcdf97', '#FFFFFF']} style={{ flex: 1 }}>
        <TouchableOpacity onPress={() => router.push('/')}> 
          <View style={SHARED.header}>
            <Image source={require('@/assets/images/fareshare/logo.png')} style={SHARED.logoImage} />
            <Text style={SHARED.logoText}>FareShare</Text>
            <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {user ? (
                <>
                  <Text style={{ color: '#fff', fontWeight: 'bold', marginRight: 4 }}>{user.email.split('@')[0]}</Text>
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

        <ScrollView>
          {userData && (
            <>
              <View style={styles.profileSection}> 
                <Image source={profilePhoto || require('@/assets/images/fareshare/default_icon.png')} style={styles.profileImage} /> 
                <TouchableOpacity style={styles.editIcon} onPress={() => setEditModalVisible(true)}>
                  <Feather name="edit-3" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={styles.nameText}>{userData.firstName} {userData.lastName}</Text>
                <Text style={styles.licenseText}>License Verified: {userData.licenseValidated ? 'Yes' : 'No'}</Text>
                <Text style={styles.reviewText}>Rating: {userData.reviewScoreUser} ⭐ ({userData.totalReviews} reviews)</Text>
              </View>

              <View style={styles.section}> 
                <Text style={styles.sectionTitle}>Personal Information</Text>
                <Text style={styles.infoText}>Phone: {userData.phone}</Text>
                <Text style={styles.infoText}>Email: {userData.email}</Text>
                <Text style={styles.infoText}>Wallet: ${userData.wallet}</Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Driver Details</Text>
                <Text style={styles.infoText}>License Number: {licenseNo || 'Not Provided'}</Text>
                <Text style={styles.infoText}>Car Name: {carName || 'Not Provided'}</Text>
                <Text style={styles.infoText}>Seats Available: {seats || 'Not Provided'}</Text>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Emergency Contact</Text>
                <Text style={styles.infoText}>Phone: {emergencyPhone}</Text>
                <TouchableOpacity 
                  style={[styles.button, { backgroundColor: '#06D6A0' }]} 
                  onPress={() => setEditEmergencyContactModalVisible(true)}
                >
                  <Text style={styles.buttonText}>Edit Emergency Contact</Text>
                </TouchableOpacity>
              </View>


              <View style={styles.section}> 
                <Text style={styles.sectionTitle}>Groups</Text>
                <TouchableOpacity style={styles.button} onPress={() => setCreateGroupModalVisible(true)}> 
                  <Text style={styles.buttonText}>Create New Group</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.section}> 
                <Text style={styles.sectionTitle}>Ride History</Text>
                <TouchableOpacity style={styles.button} onPress={() => router.push('/past_ride')}> 
                  <Text style={styles.buttonText}>View Past Rides</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.section}> 
                <Text style={styles.sectionTitle}>Driver Details</Text>
                <TouchableOpacity style={styles.button} onPress={() => setAddDriverModalVisible(true)}>
                  <Text style={styles.buttonText}>Add Driver Info</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.section}> 
                <Text style={styles.sectionTitle}>App Settings</Text>
                <Text style={styles.infoText}>Settings section placeholder</Text>
              </View>
            </>
          )}
        </ScrollView>

      {/* Create Group Modal */}
       <Modal visible={createGroupModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.modalBackdrop} onPress={() => setCreateGroupModalVisible(false)} />
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Create New Group</Text>

              <TextInput
                placeholder="Group Name"
                style={styles.input}
                value={newGroupName}
                onChangeText={setNewGroupName}
              />
              
              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#06D6A0' }]}
                onPress={handleCreateGroup}
              >
                <Text style={styles.buttonText}>Create Group</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        <Modal visible={editEmergencyContactModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity 
              style={styles.modalBackdrop} 
              onPress={() => setEditEmergencyContactModalVisible(false)} 
            />
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Edit Emergency Contact</Text>

              <TextInput
                placeholder="Emergency Contact Phone"
                style={styles.input}
                value={newEmergencyPhone}
                onChangeText={setNewEmergencyPhone}
                keyboardType="phone-pad"
              />

              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#007bff' }]}
                onPress={updateEmergencyContact}
              >
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#007bff' }]}
                onPress={() => setEditEmergencyContactModalVisible(false)}
              >
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

        <Modal visible={addDriverModalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.modalBackdrop} onPress={() => setAddDriverModalVisible(false)} />
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Add Driver Info</Text>

              <TextInput
                placeholder="License Number"
                style={styles.input}
                value={licenseNo}
                onChangeText={setLicenseNo}
              />
              <TextInput
                placeholder="Car Name"
                style={styles.input}
                value={carName}
                onChangeText={setCarName}
              />
              <TextInput
                placeholder="Seats Available"
                style={styles.input}
                keyboardType="numeric"
                value={seats}
                onChangeText={setSeats}
              />

              <TouchableOpacity
                style={[styles.button, { backgroundColor: '#06D6A0' }]}
                onPress={handleAddDriver}
              >
                <Text style={styles.buttonText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  section: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 16,
    borderRadius: 10,
    borderLeftWidth: 6,
    borderBottomWidth: 6,
    borderWidth: 2,
    borderColor: '#FFD166',
    backgroundColor: '#fff',
  },
  profileSection: {
    alignItems: 'center',
    position: 'relative',
    backgroundColor: '#FFD166',
    borderRadius: 10,
    paddingVertical: 30,
    marginHorizontal: 16,
    marginVertical: 10,
  },
  editIcon: {
    position: 'absolute',
    top: 20,
    right: 20,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  nameText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  licenseText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
  },
  reviewText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 16,
    color: '#555',
    marginBottom: 4,
  },
  button: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  modalOverlay: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  photoPicker: {
    alignItems: 'center',
    marginBottom: 12,
  },
  editProfileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 6,
  },
  pickText: {
    fontSize: 14,
    color: '#007bff',
  },
  modalLabel: {
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalLabel: {
    fontWeight: 'bold',
    marginVertical: 8,
    textAlign: 'center',
  },
  colorOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  colorBlob: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedBlob: {
    borderColor: '#333',
  },

});
