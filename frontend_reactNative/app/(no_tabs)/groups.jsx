import { StyleSheet, SafeAreaView, TouchableOpacity, View, Text, Image, FlatList, Modal, TextInput } from 'react-native';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { SHARED, COLORS } from '../styles/global.jsx';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';


// Simulated MongoDB data
const groupData = {
  groupID: '123',
  groupName: 'FareShare Group',
  groupColor: '#06D6A0',
  users: [
    { _id: '1', firstName: 'John', lastName: 'Doe' },
    { _id: '2', firstName: 'Jane', lastName: 'Smith' },
    { _id: '3', firstName: 'Bob', lastName: 'Johnson' },
  ],
};

export default function GroupPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe(); // Clean up on unmount
  }, []);

  const [users, setUsers] = useState([]);
  const [groupColor, setGroupColor] = useState('#000000');
  const [groupName, setGroupName] = useState('GroupName');
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [newMemberPhone, setNewMemberPhone] = useState('');

  const colorOptions = ['#8338EC', '#0BC2DE', '#06D6A0', '#FB8500', '#EF476F'];

  useEffect(() => {
    setUsers(groupData.users);
    setGroupColor(groupData.groupColor);
    setGroupName(groupData.groupName);
  }, []);

  const renderUser = ({ item }) => (
    <View style={styles.userContainer}>
      <Text style={styles.userName}>{item.firstName} {item.lastName}</Text>
    </View>
  );

  const confirmLeaveGroup = () => {
    console.log('User left group', groupData.groupID);
    setLeaveModalVisible(false);
    router.push('index');
  };

  const handleSaveChanges = () => {
    console.log('Group updated:', groupName, groupColor);
    setEditModalVisible(false);
  };

  const handleAddMember = async () => {
    try {
      const res = await fetch(`https://your-api.com/api/groups/${groupData.groupID}/add-member`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: newMemberPhone }),
      });
      if (!res.ok) throw new Error();
      const addedUser = await res.json();
      setUsers(prev => [...prev, addedUser]);
      setAddModalVisible(false);
      setNewMemberPhone('');
    } catch {
      alert('Could not add that member.');
    }
  };

  return (
    <SafeAreaView style={SHARED.container}>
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

      <View style={[styles.titleSection, { backgroundColor: groupColor }]}>  
        <Text style={styles.title}>{groupName}</Text>
        <TouchableOpacity style={styles.editButton} onPress={() => setEditModalVisible(true)}>
          <Feather name="edit-3" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={users}
        keyExtractor={item => item._id}
        renderItem={renderUser}
        contentContainerStyle={styles.userList}
      />

      <View style={styles.actionRow}>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: "red" }]} onPress={() => setLeaveModalVisible(true)}>
          <Text style={styles.actionText}>Leave Group</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionButton, { backgroundColor: groupColor }]} onPress={() => setAddModalVisible(true)}>
          <Text style={styles.actionText}>Add Member</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      {[
        {
          visible: editModalVisible,
          onClose: () => setEditModalVisible(false),
          content: (
            <>
              <TextInput
                placeholder="Group Name"
                value={groupName}
                onChangeText={setGroupName}
                style={styles.input}
              />
              <View style={styles.colorOptionsContainer}>
                {colorOptions.map(color => (
                  <TouchableOpacity
                    key={color}
                    style={[
                      styles.colorBlob,
                      { backgroundColor: color },
                      groupColor === color && styles.selectedBlob,
                    ]}
                    onPress={() => setGroupColor(color)}
                  />
                ))}
              </View>
              <TouchableOpacity style={[styles.confirmButton, { backgroundColor: '#000' }]} onPress={handleSaveChanges}>
                <Text style={styles.confirmText}>Save</Text>
              </TouchableOpacity>
            </>
          )
        },
        {
          visible: addModalVisible,
          onClose: () => setAddModalVisible(false),
          content: (
            <>
              <Text style={styles.modalTitle}>Add Member</Text>
              <TextInput
                placeholder="Phone number"
                keyboardType="phone-pad"
                value={newMemberPhone}
                onChangeText={setNewMemberPhone}
                style={styles.input}
              />
              <TouchableOpacity style={[styles.confirmButton, { backgroundColor: '#06D6A0' }]} onPress={handleAddMember}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </>
          )
        },
        {
          visible: leaveModalVisible,
          onClose: () => setLeaveModalVisible(false),
          content: (
            <>
              <Text style={styles.modalTitle}>Leave Group</Text>
              <Text style={styles.modalMessage}>Confirm exit?</Text>
              <TouchableOpacity style={[styles.confirmButton, { backgroundColor: '#06D6A0' }]} onPress={confirmLeaveGroup}>
                <Text style={styles.confirmText}>Confirm</Text>
              </TouchableOpacity>
            </>
          )
        }
      ].map((m, i) => (
        <Modal key={i} visible={m.visible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <TouchableOpacity style={styles.modalBackdrop} onPress={m.onClose} />
            <View style={styles.modalContent}>{m.content}</View>
          </View>
        </Modal>
      ))}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  titleSection: { margin: 16, padding: 20, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 32, color: '#fff', paddingTop: 80, fontWeight: 'bold' },
  editButton: { padding: 8, backgroundColor: '#fff', borderRadius: 5, marginTop: -80 },
  userList: { paddingHorizontal: 16 },
  userContainer: { paddingVertical: 10, borderBottomWidth: 1, borderColor: '#ddd' },
  userName: { fontSize: 18, color: '#333' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', margin: 16 },
  actionButton: { flex: 1, padding: 12, borderRadius: 8, alignItems: 'center', marginHorizontal: 4 },
  actionText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

  modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  modalBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { width: '80%', backgroundColor: '#fff', padding: 20, borderRadius: 10 },

  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 16 },
  colorOptionsContainer: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  colorBlob: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, borderColor: 'transparent' },
  selectedBlob: { borderColor: '#333' },

  confirmButton: { padding: 10, borderRadius: 5, alignItems: 'center' },
  confirmText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  modalMessage: { fontSize: 16, textAlign: 'center', marginBottom: 12 },
});