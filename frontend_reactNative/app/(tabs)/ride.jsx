import { View, Image, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import { useRouter } from 'expo-router';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SHARED, COLORS } from '../styles/global.jsx';
import { LinearGradient } from 'expo-linear-gradient';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Feather } from '@expo/vector-icons';

const rides = [ //sample data
    {
        _id: '1', // In a real scenario, MongoDB would generate this
        from: 'Auckland',
        to: 'Wellington',
        cost: 50,
        dateTime: '2025-03-23T14:30:00.000Z', // March 23, 2025 at 2:30 PM UTC
        driverID: 'driverA_id', // Replace with actual driver ObjectId
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name A', // Added for display in the list
        carName: 'Car Name',       // Added for display in the list
        image: require('@/assets/images/fareshare/default_icon.png'), // Kept for image
        seats: 4,                 // Kept for seats
    },
    {
        _id: '2',
        from: 'Hamilton',
        to: 'Tauranga',
        cost: 30,
        dateTime: '2025-03-24T14:25:00.000Z', // March 24, 2025 at 2:25 PM UTC
        driverID: 'driverB_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name B',
        carName: 'Another Car',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 1,
    },
    {
        _id: '3',
        from: 'Rotorua',
        to: 'Taupo',
        cost: 25,
        dateTime: '2025-03-25T14:36:00.000Z', // March 25, 2025 at 2:36 PM UTC
        driverID: 'driverC_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name C',
        carName: 'Yet Another Car',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 4,
    },
    {
        _id: '4',
        from: 'Palmerston North',
        to: 'Napier',
        cost: 40,
        dateTime: '2025-03-26T14:30:00.000Z', // March 26, 2025 at 2:30 PM UTC
        driverID: 'driverD_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name D',
        carName: 'Spacious Van',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 5,
    },
    {
        _id: '5',
        from: 'Wellington',
        to: 'Nelson',
        cost: 60,
        dateTime: '2025-03-23T14:20:00.000Z', // March 23, 2025 at 2:20 PM UTC
        driverID: 'driverE_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name E',
        carName: 'Comfort Cruiser',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 3,
    },
    
    {
        _id: '6',
        from: 'Rotorua',
        to: 'Taupo',
        cost: 25,
        dateTime: '2025-03-25T14:36:00.000Z', // March 25, 2025 at 2:36 PM UTC
        driverID: 'driverF_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name F',
        carName: 'Yet Another Car',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 4,
    },
    {
        _id: '7',
        from: 'Palmerston North',
        to: 'Napier',
        cost: 40,
        dateTime: '2025-03-26T14:30:00.000Z', // March 26, 2025 at 2:30 PM UTC
        driverID: 'driverG_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name G',
        carName: 'Spacious Van',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 5,
    },
    {
        _id: '8',
        from: 'Wellington',
        to: 'Nelson',
        cost: 60,
        dateTime: '2025-03-23T14:20:00.000Z', // March 23, 2025 at 2:20 PM UTC
        driverID: 'driverH_id',
        passengers: [],
        driverValidationOTPs: [],
        status: 'pending',
        driverName: 'Driver Name H',
        carName: 'Comfort Cruiser',
        image: require('@/assets/images/fareshare/default_icon.png'),
        seats: 3,
    },
];

export default function RideList() {
    const [from, setFrom] = useState('');
    const [to, setTo] = useState('');
    const [seats, setSeats] = useState('');
    const [date, setDate] = useState(new Date());
    const [filteredRides, setFilteredRides] = useState(rides);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showTimePicker, setShowTimePicker] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const router = useRouter();
    const [user, setUser] = useState(null);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
        setUser(currentUser);
        });
        return () => unsubscribe(); // Clean up on unmount
    }, []);

    const handleSearch = () => {
        const selectedDate = new Date(date);
        const threeDaysLater = new Date(selectedDate);
        threeDaysLater.setDate(selectedDate.getDate() + 3);
        threeDaysLater.setHours(23, 59, 59, 999); // Set to the very end of the third day

        const newFiltered = rides.filter(ride => {
            const rideDateTime = new Date(ride.dateTime);

            const isWithinNextThreeDays =
                rideDateTime >= selectedDate && rideDateTime <= threeDaysLater;

            const fromMatch = !from || ride.from.toLowerCase().trim().includes(from.toLowerCase().trim());
            const toMatch = !to || ride.to.toLowerCase().trim().includes(to.toLowerCase().trim());
            const seatMatch = seats ? ride.seats >= parseInt(seats) : true;

            return fromMatch && toMatch && seatMatch && isWithinNextThreeDays;
        });
        setFilteredRides(newFiltered);
    };

    const onChangeDate = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setDate(selectedDate);
        }
    };

    const onChangeTime = (event, selectedTime) => {
        setShowTimePicker(Platform.OS === 'ios');
        if (selectedTime) {
            const newDate = new Date(date);
            newDate.setHours(selectedTime.getHours(), selectedTime.getMinutes());
            setDate(newDate);
        }
    };

    const showDatepicker = () => {
        setShowDatePicker(true);
    };

    const showTimepicker = () => {
        setShowTimePicker(true);
    };

    return (
        <SafeAreaView style={SHARED.container}>
            <LinearGradient
                colors={['#96f8ff', '#FFFFFF']}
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


                <TouchableOpacity 
                    style={styles.titleSection}
                    onPress={() => setShowSearch(!showSearch)}
                    >
                    <Text style={styles.title}>{showSearch ? "Search A Ride?" : "Hide Search Menu"}</Text>
                </TouchableOpacity>

                {/* Search Box */}
                {!showSearch && (
                    <View style={styles.searchBox}>
                        {/* Your existing search fields here */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>From:</Text>
                            <TextInput style={styles.input} placeholder="Any" value={from} onChangeText={setFrom} />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>To:</Text>
                            <TextInput style={styles.input} placeholder="Any" value={to} onChangeText={setTo} />
                        </View>

                        <View style={styles.row}>
                            <View style={styles.smallInputGroup}>
                                <Text style={styles.label}>Seats:</Text>
                                <TextInput
                                    style={styles.smallInput}
                                    placeholder="Any"
                                    keyboardType="numeric"
                                    value={seats}
                                    onChangeText={setSeats}
                                />
                            </View>

                            <View style={styles.smallInputGroup}>
                                <Text style={styles.label}>Date:</Text>
                                {/* Web or mobile date input */}
                                {Platform.OS === 'web' ? (
                                    <input
                                        type="date"
                                        value={date.toLocaleDateString('en-CA')}
                                        onChange={(e) => {
                                            const newDate = new Date(e.target.value);
                                            setDate(newDate);
                                        }}
                                        style={styles.smallInput}
                                    />
                                ) : (
                                    <TouchableOpacity onPress={showDatepicker} style={styles.smallInput}>
                                        <Text>{date.toLocaleDateString()}</Text>
                                    </TouchableOpacity>
                                )}
                                {showDatePicker && (
                                    <DateTimePicker
                                        testID="datePicker"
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
                                        value={`${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`}
                                        onChange={(e) => {
                                            const [hours, minutes] = e.target.value.split(':').map(Number);
                                            const newDate = new Date(date);
                                            newDate.setHours(hours);
                                            newDate.setMinutes(minutes);
                                            setDate(newDate);
                                        }}
                                        style={styles.smallInput}
                                    />
                                ) : (
                                    <TouchableOpacity onPress={showTimepicker} style={styles.smallInput}>
                                        <Text>{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                                    </TouchableOpacity>
                                )}
                                {showTimePicker && (
                                    <DateTimePicker
                                        testID="timePicker"
                                        value={date}
                                        mode="time"
                                        is24Hour={false}
                                        display="default"
                                        onChange={onChangeTime}
                                    />
                                )}
                            </View>
                        </View>

                        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
                            <Text style={styles.searchButtonText}>Catch a Ride</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* List of Rides */}
                <FlatList
                    data={filteredRides}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.list}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.card}>
                            {/* <Image source={{ uri: item.image }} style={styles.driverImage} /> Use this when connecting to DB*/}
                            <Image source={item.image} style={styles.driverImage} />
                            <View style={styles.info}>
                                <Text style={styles.driverName}>{item.driverName}</Text>
                                <Text style={styles.carName}>{item.carName}</Text>
                                <Text style={styles.time}>Drives on {new Date(item.dateTime).toLocaleString()}</Text>
                            </View>
                            <View style={styles.meta}>
                                <Text style={styles.seats}>Seats Open: {item.seats}</Text>
                                <Text style={styles.price}>NZ$ {item.cost}</Text>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </LinearGradient>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    titleSection: {
      marginTop: 20,
      marginHorizontal: 16,
      backgroundColor: '#0BC2DE',
      paddingHorizontal: 15,
      paddingVertical: 20,
      borderTopLeftRadius: 12,
      borderTopRightRadius: 12,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    searchBox: {
        backgroundColor: '#e0f0ff',
        marginHorizontal: 16,
        marginBottom: 8,
        padding: 16,
        borderBottomLeftRadius: 12,
        borderBottomRightRadius: 12,
    },
    inputGroup: {
        marginBottom: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#333',
        marginBottom: 4,
    },
    input: {
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        fontSize: 16,
        borderWidth: 1,
        borderColor: '#ccc',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    smallInputGroup: {
        flex: 1,
        marginRight: 8,
    },
    smallInput: {
        backgroundColor: '#fff',
        paddingHorizontal: 8,
        paddingVertical: 6,
        borderRadius: 8,
        fontSize: 14,
        borderWidth: 1,
        borderColor: '#ccc',
        
        appearance: 'none',
        WebkitAppearance: 'none',
        MozAppearance: 'none',
    
        height: 36, 
        paddingLeft: 6,
        paddingRight: 6,
    },    
    searchButton: {
        marginTop: 12,
        backgroundColor: '#0BC2DE',
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
    },
    searchButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    list: {
        paddingHorizontal: 16,
        paddingTop: 8,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f8f8f8',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    driverImage: {
        width: 60,
        height: 60,
        borderRadius: 30,
    },
    info: {
        flex: 1,
        marginLeft: 12,
    },
    driverName: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    carName: {
        fontSize: 14,
        color: '#777',
    },
    time: {
        fontSize: 12,
        color: '#aaa',
        marginTop: 2,
    },
    meta: {
        alignItems: 'flex-end',
    },
    seats: {
        fontSize: 12,
        color: '#555',
    },
    price: {
        fontSize: 18,
        fontWeight: 'bold',
        marginTop: 4,
        color: '#000',
    },
    toggleButton: {
        padding: 10,
        margin: 10,
        borderRadius: 20,
        alignItems: 'center',
    },
    
    toggleButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
});