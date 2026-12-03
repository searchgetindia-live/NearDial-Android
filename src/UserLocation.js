import React, { useState, useEffect, useContext } from 'react';
import { TouchableOpacity, ScrollView,Modal, Alert } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { StyleSheet, Text, View, Image, Linking, Button } from 'react-native';
import { AppProvider, AppContextScreen } from './useContextScr/AppContextScreen';
import { Dropdown } from 'react-native-element-dropdown';
import config from '../config';
import axios from "axios";
import ImagePicker from 'react-native-image-crop-picker';
import Ionicons from 'react-native-vector-icons/SimpleLineIcons';

import AsyncStorage from '@react-native-async-storage/async-storage';




export default function Searches({ props, navigation, route }) {


  // useState & Variable Declration;
  const [useApiStateDistrict, setAPiStateDistrict] = useState([])
  const [getDistrictData, setDistrictData] = useState([]);
  const [getSubDistrictData, setSubDistrictData] = useState([]);
  const [useMyArea, setMyArea] = useState([]);
  const [setLastAreaHere, useLastAreaHERE] = useState([])
  //.......................SAVA DATA LIST...........................
  const [setSaveSTATEName, SaveSTATEName] = useState('')

  const [setSaveDistrictName, SaveDISTRICTName] = useState('')
  const [setSaveSUBDistrictName, SaveSUBDISTRICTName] = useState('')
  const [setSaveAreaName, SaveAreaName] = useState('')
  const [setSaveServiceName, SaveServiceName] = useState('')

  //.........................Business Api.............................
  const [useBusinessApi, setBusinessApi] = useState([])
  const [useLiveUserData, setLiveUserData] = useState()
  const [useNewLocation, setNewLocation] = useState()
  const [refresh, setRefresh] = useState(false);
  const [isLoaded, setIsLoaded] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setLiveId] = useState(false);
  // Use Context  Hook
  const {  userProfile, setUserProfile } = useContext(AppContextScreen);




  useEffect(() => {
    const getUserIDFromStorage = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem('UserID');
        if (storedUserId !== null) {
          const parsedUserId = JSON.parse(storedUserId);
          setLiveId(parsedUserId);
          console.log('UserID retrieved:', parsedUserId);
        } else {
          console.log('No UserID found in AsyncStorage');
        }
      } catch (error) {
        console.error('Error retrieving UserID from AsyncStorage:', error);
      }
    };

    getUserIDFromStorage();
  }, [navigation , LiveGetData]);



 
  //  areaList Filter
  useEffect(() => {
    LiveGetData();
  }, []);






  
  const LiveGetData = async () => {
     setRefresh(!refresh);
     
    try {
      
      const storedUserId = await AsyncStorage.getItem('UserID');
        if (storedUserId !== null) {
          const UserId = JSON.parse(storedUserId);
          var Id = UserId;
          console.log('UserID retrieved:', Id);
        }
      const response = await fetch(`${config.BASE_URL}/api/users/${Id}?populate=*`,
        {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
            'Content-Type': 'multipart/form-data',
          },
        }

      );
      const json_rsons = await response.json();
      console.log("json_rsons",json_rsons)
      // setData(json_rsons.data);
      setLiveUserData(json_rsons)
    } catch (error) {
      console.error(error);
    } finally {
    }
  };




  useEffect(() => {

    axios.get(`${config.BASE_URL}/api/all-state-lists`,
      { headers: { Authorization: `Bearer ${config.SearchToken}` }, }
    )
      .then(res => {
        const ALLnewList = res.data.data;
        const STATEandDistrctValue = ALLnewList.map(item => {
          const { createdAt, updatedAt, publishedAt, ...rest } = item.attributes;
          return { id: item.id, attributes: rest };
        });

        let StateValueList = [...new Map(STATEandDistrctValue.map(item => [item.attributes['STATE_NAME'], item.attributes])).values()];

        setAPiStateDistrict(StateValueList);

      });

  }, [])


  //............................................................................................


  function onClickSTATEName(item) {

    axios.get(`${config.BASE_URL}/api/all-state-districts?&filters[STATE_NAME][$eq]=${item}`,
      { headers: { Authorization: `Bearer ${config.SearchToken}` }, })
      .then(res => {
        const ALLnewList = res.data.data;
        const UpdateList = ALLnewList.map(item => {
          const { createdAt, updatedAt, publishedAt, ...rest } = item.attributes;
          return { id: item.id, attributes: rest };
        });
        let STATEandDistrctValueupdated = [...new Map(UpdateList.map(item => [item.attributes['DISTRICT_NAME'], item.attributes])).values()];

        STATEandDistrctValueupdated.sort();
        setDistrictData(STATEandDistrctValueupdated);

      });
  }


  //-----------------Handle Distrct Data--------------------------------/
  async function handleSubDistrict(item) {
    setIsLoading(true);

    const STATE_LIST = setSaveSTATEName;
    const urls = [
      `${config.LOCATION_URL}/api/maharashtras?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/gujarat-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/delhi-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/andaman-and-nicobar-islands?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/andhrapradesh-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/arunachalpradesh-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/assam-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/chhattisgarh-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/dadra-and-nagar-havelis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/daman-and-diu-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/haryana-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/himachalpradesh-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/jharkhand-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/karnataka-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/kerala-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/lakshadweep-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/manipur-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/meghalaya-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/mizoram-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/odisha-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/puducherry-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/punjab-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/rajasthan-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/tamil-nadu-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/tripura-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/uttarakhand-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/west-bengal-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,
      `${config.LOCATION_URL}/api/madhya-pradesh-apis?filters[STATE_NAME][$eq]=${STATE_LIST}&filters[DISTRICT_NAME][$eq]=${item}`,

    ];
    const fetchOptions = {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${config.Universal}`
      }
    };

    const requests = urls.map(url => fetch(url, fetchOptions));

    Promise.all(requests)
      .then(responses => Promise.all(responses.map(response => response.json())))
      .then(data => {

        //---------MAHARASHTRA----------//
        const MaharashtraList = data[0]?.data;
        //-------Gujarat----------------//
        const GujaratList = data[1]?.data;
        //---------DELHI---------------//
        const DelhiList = data[2]?.data;

        //---------Andaman---------------//
        const Andaman = data[3]?.data;

        //---------Andhrapradesh---------------//
        const Andhrapradesh = data[4]?.data;

        //---------Arunachalpradesh---------------//
        const Arunachalpradesh = data[5]?.data;

        //---------assam---------------//
        const Assam = data[6]?.data;

        //---------chhattisgarh---------------//
        const Chhattisgarh = data[7]?.data;

        //---------DadraHavelis---------------//
        const DadraHavelis = data[8]?.data;

        //---------DamanDiu---------------//
        const DamanDiu = data[9]?.data;

        //---------Haryana---------------//
        const Haryana = data[10]?.data;

        //---------Himachalpradesh---------------//
        const Himachalpradesh = data[11]?.data;

        //---------Jharkhand---------------//
        const Jharkhand = data[12]?.data;

        //---------Karnataka---------------//
        const Karnataka = data[13]?.data;

        //---------Kerala---------------//
        const Kerala = data[14]?.data;

        //---------Lakshadweep---------------//
        const Lakshadweep = data[15]?.data;

        //------------------------//
        const Manipur = data[16]?.data;

        //---------Meghalaya---------------//
        const Meghalaya = data[17]?.data;

        //---------Mizoram---------------//
        const Mizoram = data[18]?.data;

        //---------Odisha---------------//
        const Odisha = data[19]?.data;

        //---------Puducherry---------------//
        const Puducherry = data[20]?.data;

        //---------Punjab---------------//
        const Punjab = data[21]?.data;

        //---------rajasthan---------------//
        const Rajasthan = data[22]?.data;

        //---------TamilNadu---------------//
        const TamilNadu = data[23]?.data;

        //---------Tripura---------------//
        const Tripura = data[24]?.data;

        //---------Uttarakhand---------------//
        const Uttarakhand = data[25]?.data;

        //---------WestBengal---------------//
        const WestBengal = data[26]?.data;

        //---------MadhyaPradesh---------------//
        const MadhyaPradesh = data[27]?.data;


        //----------All STATE API Murrge //
        const MyAllLoc = [
          ...MaharashtraList,
          ...GujaratList,
          ...DelhiList,
          ...Andaman,
          ...Andhrapradesh,
          ...Arunachalpradesh,
          ...Assam,
          ...Chhattisgarh,
          ...DadraHavelis,
          ...DamanDiu,
          ...Haryana,
          ...Himachalpradesh,
          ...Jharkhand,
          ...Karnataka,
          ...Kerala,
          ...Lakshadweep,
          ...Manipur,
          ...Meghalaya,
          ...Mizoram,
          ...Odisha,
          ...Puducherry,
          ...Punjab,
          ...Rajasthan,
          ...TamilNadu,
          ...Tripura,
          ...Uttarakhand,
          ...WestBengal,
          ...MadhyaPradesh,
        ]




        const AllApiLIST = MyAllLoc.map(item => {
          const { createdAt, updatedAt, publishedAt, ...rest } = item.attributes;
          return { id: item.id, attributes: rest };
        });
        setIsLoading(false);
        useLastAreaHERE(AllApiLIST)
        let All_API_Filter = [...new Map(AllApiLIST.map(item_2 => [item_2.attributes['SUB_DISTRICT_NAME'], item_2.attributes])).values()];
        All_API_Filter.sort();
        setSubDistrictData(All_API_Filter);
      })
      .catch(error => {
        // Handle errors
        console.error("An error occurred:", error);
      });

  };

  //..............................Area and City Area.......................

  const handleArea = item => {
    let areadata = setLastAreaHere.filter(area_1 => area_1.attributes.SUB_DISTRICT_NAME == item);
    areadata = [...new Map(areadata.map(itemValue => [itemValue.attributes['Area_Name'], itemValue.attributes])).values()];
    areadata.sort();
    setMyArea(areadata);
  };


  // BusinessApi Selection Field

  const BusinessApi = async () => {
    try {
      const response = await fetch(`${config.BASE_URL}/api/services`,
        {
          headers: {
            Authorization: `Bearer ${config.SearchToken}`,
          },
        }
      );
      const json_rsons = await response.json();
      const B_API = json_rsons.data;
      let B_Api_data = B_API.map(area_1 => area_1.attributes);
      setBusinessApi(B_Api_data)
      // console.log("BusinessApi" , B_Api_data)

    } catch (error) {
      console.error(error);
    } finally {
    }
  };

  // User Update Data
  // ..........................................

  const reqBody =
  {
    STATE_NAME: setSaveSTATEName,
    DISTRICT_NAME: setSaveDistrictName,
    SUB_DISTRICT_NAME: setSaveSUBDistrictName,
    Area_Name: setSaveAreaName,
    clientServiceName: setSaveServiceName,
    user: userId,
  };


  //...........User ADD LOCATION DATA HERE...........
  function handleADDdata() {
    if ((setSaveSTATEName.trim() !== "") &&
      (setSaveDistrictName.trim() !== "") &&
      (setSaveSUBDistrictName.trim() !== "") &&
      (setSaveServiceName.trim() !== "")) {
      fetch(`${config.BASE_URL}/api/area-businesses?populate=*`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            //  Authorization: `Bearer ${token}`,
            Authorization: `Bearer ${config.SearchToken}`,
          },
          body: JSON.stringify({ data: reqBody })
        })
        .then((data) => { return data.json(); })
        .then((resp) => {

          Alert.alert("STATUS", "Your Location & Business Is Added");
          LiveGetData()


        })
        .catch((err) => {
          console.log("err", err)
          Alert.alert(err)
        })

    }
    else {
      Alert.alert("Select Your All  Area & Business")
    }

  }

  //.................USER UPDATE LOCATION DATA HERE..................

  function handleUpdateData() {
    let AreaBsId = useLiveUserData?.area_business?.id;
    let USERBUSINESS = useLiveUserData?.area_business;

    if ((USERBUSINESS !== null) &&
      (setSaveSTATEName.length !== 0) &&
      (setSaveDistrictName.length !== 0) &&
      (setSaveSUBDistrictName !== 0) &&
      (setSaveServiceName.length !== 0)
    ) {


      // console.log("Live User data" ,)
      fetch(`${config.BASE_URL}/api/area-businesses/${AreaBsId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            Authorization: `Bearer ${config.SearchToken}`,
          },
          body: JSON.stringify({ data: reqBody })

        }
      )
        .then((data) => { return data.json(); })
        .then((data) => {
          // console.log("data---", data)
          Alert.alert("STATUS", "Your Location & Business Is Updateded ")
          LiveGetData()
          //navigation.navigate('Logout') 

        })
        .catch((err) => {
          console.log("err", err)
          Alert.alert(err)
        })
    }
    else {
      Alert.alert("Select Your Area & Business")

    }
  }


  // Uplaod Business Images

  function BusinessOneCall() {

    // Generate a unique file name, e.g., using a timestamp
    var timestamp = new Date().getTime();
    var random = Math.floor(Math.random() * 100);

    ImagePicker.openPicker({
      width: 400,
      height: 400,
      cropping: true,
    })
      .then((image) => {
        // Send the selected image to the server
        const formData = new FormData();
        formData.append('files', {
          uri: image.path,
          type: image.mime,
          name: `BusinessImgOne_${timestamp}_${random}.jpg`,
        });

        // Make an Axios POST request to your Strapi backend to update the user's profile image
        axios.post(`${config.BASE_URL}/api/upload?populate=*`,
          formData, {
          headers: {
            'Authorization': 'Bearer ' + config.SearchToken, // Add user's JWT token
            'Content-Type': 'multipart/form-data',
          },
        })
          .then((response) => {
            console.log('Image uploaded successfully');
            //console.log("response" , response)
            console.log("IMGNAME-->1", response)
            const MyImgOneUrl = response.data[0].url;
            //Alert.alert("Seccufull")
            // Update the user's profile image URL in your app's state
            AddBusinessOneImg(MyImgOneUrl)
          })
          .catch((error) => {
            console.log('Image upload failed: ', error);
            Alert.alert("internal problem")
          });
      })
      .catch((error) => {
        console.log('Image picker error: ', error);
        // Alert.alert("STATUS", "Current Image Not Uploaded");
      });
  }

  function AddBusinessOneImg(MyImgOneUrl) {

    const reqBodyImgOne = { BusinessImgoneURL: MyImgOneUrl };
    let AreaBsId = useLiveUserData?.area_business?.id;
    // let USERBUSINESS = useLiveUserData?.area_business;

    if (true) {


      // console.log("Live User data" ,)
      fetch(`${config.BASE_URL}/api/area-businesses/${AreaBsId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            Authorization: `Bearer ${config.SearchToken}`,
          },
          body: JSON.stringify({ data: reqBodyImgOne })

        }
      )
        .then((data) => { return data.json(); })
        .then((data) => {
          // console.log("data---", data)
          LiveGetData()
          Alert.alert("STATUS", "Your Image Is Updated")

          //navigation.navigate('Logout') 

        })
        .catch((err) => {
          console.log("err", err)
          Alert.alert(err)
        })
    }
    else {
      Alert.alert("wrong")

    }

  }


  function BusinessTwoCall() {

    // Generate a unique file name, e.g., using a timestamp
    var timestamp = new Date().getTime();
    var random = Math.floor(Math.random() * 100);

    ImagePicker.openPicker({
      width: 400,
      height: 400,
      cropping: true,
    })
      .then((image) => {
        // Send the selected image to the server
        const formData = new FormData();
        formData.append('files', {
          uri: image.path,
          type: image.mime,
          name: `BusinessImgOne_${timestamp}_${random}.jpg`,
        });

        // Make an Axios POST request to your Strapi backend to update the user's profile image
        axios.post(`${config.BASE_URL}/api/upload?populate=*`,
          formData, {
          headers: {
            'Authorization': 'Bearer ' + config.SearchToken, // Add user's JWT token
            'Content-Type': 'multipart/form-data',
          },
        })
          .then((response) => {
            console.log('Image uploaded successfully');
            const MyImgTwoUrl = response.data[0].url;
            AddBusinessTwoImg(MyImgTwoUrl)
          })
          .catch((error) => {
            console.log('Image upload failed: ', error);
            Alert.alert("internal problem")
          });
      })
      .catch((error) => {
        console.log('Image picker error: ', error);
        // Alert.alert("STATUS", "Current Image Not Uploaded");
      });
  }


  function AddBusinessTwoImg(MyImgTwoUrl) 
  {

    const reqBodyImgTwo = { BusinessImgtwoURL: MyImgTwoUrl };
    let AreaBsId = useLiveUserData?.area_business?.id;
    // let USERBUSINESS = useLiveUserData?.area_business;

    if (true) {
      // console.log("Live User data" ,)
      fetch(`${config.BASE_URL}/api/area-businesses/${AreaBsId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            Authorization: `Bearer ${config.SearchToken}`,
          },
          body: JSON.stringify({ data: reqBodyImgTwo })
        }
      )
        .then((data) => { return data.json(); })
        .then((data) => {
          // console.log("data---", data)
          LiveGetData()
          Alert.alert("STATUS", "Your Image Is Updated");
        })
        .catch((err) => {
          console.log("err", err)
          Alert.alert(err)
        })
    }
    else {
      Alert.alert("wrong")

    }

  }




  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const openModal = (imageUri) => {
    setSelectedImage(imageUri);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedImage(null);
  };

  return (
    <>
      <View style={styles.container}>
        {isLoading && (
          <View style={styles.loadingContainer}>
            <LottieView
              style={styles.loadingLottie}
              source={require('../assets/searchgetindia-animation.json')}
              autoPlay
            />
            <Text style={styles.loadingText}>Area / Location Loading</Text>
          </View>
        )}
  
        <ScrollView>
          <View style={styles.innerContainer}>
            {/* Row 1 */}
            <View style={styles.row}>
              <View style={styles.dropdownContainer}>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  itemTextStyle={styles.itemTextStyle}
                  search
                  maxHeight={400}
                  data={useApiStateDistrict}
                  labelField="STATE_NAME"
                  valueField="STATE_NAME"
                  placeholder="1.State"
                  searchPlaceholder="Search..."
                  onChange={item => {
                    onClickSTATEName(item.STATE_NAME);
                    SaveSTATEName(item.STATE_NAME);
                  }}
                />
              </View>
              <View style={styles.dropdownContainer}>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  itemTextStyle={styles.itemTextStyle}
                  search
                  maxHeight={400}
                  data={getDistrictData}
                  labelField="DISTRICT_NAME"
                  valueField="DISTRICT_NAME"
                  placeholder="2. District"
                  searchPlaceholder="Search..."
                  onChange={item => {
                    handleSubDistrict(item.DISTRICT_NAME);
                    SaveDISTRICTName(item.DISTRICT_NAME);
                  }}
                />
              </View>
            </View>
  
            {/* Row 2 */}
            <View style={styles.row}>
              <View style={styles.dropdownContainer}>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  itemTextStyle={styles.itemTextStyle}
                  search
                  maxHeight={400}
                  data={getSubDistrictData}
                  labelField="SUB_DISTRICT_NAME"
                  valueField="SUB_DISTRICT_NAME"
                  placeholder="3.City/Sub District"
                  searchPlaceholder="Search..."
                  onChange={item => {
                    handleArea(item.SUB_DISTRICT_NAME);
                    SaveSUBDISTRICTName(item.SUB_DISTRICT_NAME);
                  }}
                />
              </View>
  
              <View style={styles.dropdownContainer}>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  itemTextStyle={styles.itemTextStyle}
                  itemContainerStyle={styles.itemContainerStyle}
                  search
                  maxHeight={450}
                  data={useMyArea}
                  labelField="Area_Name"
                  valueField="Area_Name"
                  placeholder="4.Villege/Area"
                  searchPlaceholder="Search..."
                  onChange={item => {
                    SaveAreaName(item.Area_Name);
                    BusinessApi();
                  }}
                />
              </View>
            </View>
  
            {/* Row 3 */}
            <View style={styles.row}>
              <View style={styles.dropdownContainer}>
                <Dropdown
                  style={styles.dropdown}
                  placeholderStyle={styles.placeholderStyle}
                  selectedTextStyle={styles.selectedTextStyle}
                  inputSearchStyle={styles.inputSearchStyle}
                  itemTextStyle={styles.itemTextStyle}
                  itemContainerStyle={styles.itemContainerStyle}
                  search
                  maxHeight={400}
                  data={useBusinessApi}
                  labelField="Service_Name"
                  valueField="Service_Name"
                  placeholder="5.Business Name"
                  searchPlaceholder="Search..."
                  onChange={item => {
                    SaveServiceName(item.Service_Name);
                  }}
                />
              </View>
  
              <View style={styles.dropdownContainer}>
                {useLiveUserData?.area_business == null ? (
                  <Button title="Submit" color="#f38c45" onPress={handleADDdata} />
                ) : (
                  <Button title="Update Location" color="#f38c45" onPress={handleUpdateData} />
                )}
              </View>
            </View>
  
            {/* Profile and Business Info */}
            <View style={styles.infoSection}>
              <View style={styles.userNameContainer}>
                <Text style={styles.userName}>{userProfile?.user?.fullname}</Text>
              </View>
              <Text style={styles.sectionHeader}>Your Area And Business</Text>
              <View style={styles.businessInfo}>
                <Text style={styles.infoText}>
                  BUSINESS NAME : <Ionicons name="check" size={10} color="#000" />{' '}
                  {useLiveUserData?.area_business?.clientServiceName}
                </Text>
                <Text style={styles.infoText}>
                  STATE NAME : <Ionicons name="check" size={10} color="#000" />{' '}
                  {useLiveUserData?.area_business?.STATE_NAME}
                </Text>
                <Text style={styles.infoText}>
                  DISTRICT NAME : <Ionicons name="check" size={10} color="#000" />{' '}
                  {useLiveUserData?.area_business?.DISTRICT_NAME}
                </Text>
                <Text style={styles.infoText}>
                  CITY / AREA NAME : <Ionicons name="check" size={10} color="#000" />{' '}
                  {useLiveUserData?.area_business?.SUB_DISTRICT_NAME}
                </Text>
                <Text style={styles.infoText}>
                  CURRENT AREA: <Ionicons name="check" size={10} color="#000" />{' '}
                  {useLiveUserData?.area_business?.Area_Name}
                </Text>
              </View>
            </View>
  
            {/* Business Images Upload Section */}
            {useLiveUserData?.area_business ? (
              <>
                <View style={styles.imageSectionText}>
                  <Text style={styles.imageInstruction}>Add Your Business Images Here</Text>
                  <Text style={styles.imageInstruction}>अपनी व्यावसायिक छवियाँ यहां जोड़ें</Text>
                </View>
  
                <View style={styles.imageRow}>
                  {/* Image 1 */}
                  <View style={styles.imageContainer}>
                    {useLiveUserData?.area_business?.BusinessImgoneURL ? (
                      <>
                        <TouchableOpacity
                          onPress={() =>
                            openModal(`${config?.BASE_URL}${useLiveUserData?.area_business?.BusinessImgoneURL}`)
                          }>
                          <Image
                            source={{ uri: `${config?.BASE_URL}${useLiveUserData?.area_business?.BusinessImgoneURL}` }}
                            style={styles.image}
                          />
                        </TouchableOpacity>
                        <View style={styles.iconContainer}>
                          <TouchableOpacity onPress={BusinessOneCall}>
                            <Ionicons name="camera" size={30} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      </>
                    ) : (
                      <View style={styles.iconContainer}>
                        <TouchableOpacity onPress={BusinessOneCall}>
                          <Ionicons name="camera" size={30} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
  
                  {/* Image 2 */}
                  <View style={styles.imageContainer}>
                    {useLiveUserData?.area_business?.BusinessImgtwoURL ? (
                      <>
                        <TouchableOpacity
                          onPress={() =>
                            openModal(`${config?.BASE_URL}${useLiveUserData?.area_business?.BusinessImgtwoURL}`)
                          }>
                          <Image
                            source={{ uri: `${config?.BASE_URL}${useLiveUserData?.area_business?.BusinessImgtwoURL}` }}
                            style={styles.image}
                          />
                        </TouchableOpacity>
                        <View style={styles.iconContainer}>
                          <TouchableOpacity onPress={BusinessTwoCall}>
                            <Ionicons name="camera" size={30} color="#fff" />
                          </TouchableOpacity>
                        </View>
                      </>
                    ) : (
                      <View style={styles.iconContainer}>
                        <TouchableOpacity onPress={BusinessTwoCall}>
                          <Ionicons name="camera" size={30} color="#fff" />
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                </View>
  
                {/* Modal */}
                <Modal visible={modalVisible} transparent>
                  <View style={styles.modalBackground}>
                    <View style={styles.modalContainer}>
                      <Image source={{ uri: selectedImage }} style={styles.fullscreenImage} />
                      <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                        <Ionicons name="close" size={30} color="#fff" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </Modal>
              </>
            ) : (
              <Text>First Add Your Area And Business Name</Text>
            )}
          </View>
        </ScrollView>
      </View>
    </>
  );
  
}



const styles = StyleSheet.create({
  BoxContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'nowrap',
  },
  container: {
    height: '100%',
    backgroundColor: '#fff',
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  loadingLottie: {
    height: 50,
    width: 50,
  },
  loadingText: {
    color: '#606060',
  },
  innerContainer: {
    margin: 8,
    backgroundColor: '#fff',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  dropdownContainer: {
    width: '50%',
    margin: 4,
  },
  infoSection: {
    paddingLeft: 16,
    paddingBottom: 12,
  },
  userNameContainer: {
    paddingTop: 16,
  },
  userName: {
    color: '#000',
    fontSize: 18,
  },
  sectionHeader: {
    color: '#1e8742',
    fontSize: 14,
    paddingTop: 8,
    paddingBottom: 8,
  },
  businessInfo: {
    flexDirection: 'row',
  },
  infoText: {
    color: '#000',
    fontSize: 14,
    padding: 4,
    textTransform: 'uppercase',
  },
  imageSectionText: {
    paddingTop: 20,
    paddingBottom: 20,
    alignItems: 'center',
  },
  imageInstruction: {
    fontSize: 14,
    color: '#000',
  },
  imageRow: {
    flexDirection: 'row',
    paddingBottom: 32,
    paddingTop: 32,
  },
  imageContainer: {
    width: '50%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 8,
  },
  iconContainer: {
    position: 'absolute',
    bottom: 10,
    backgroundColor: '#000',
    padding: 8,
    borderRadius: 25,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: '#000000aa',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    height: '70%',
    backgroundColor: '#fff',
    borderRadius: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  closeButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: '#00000088',
    padding: 8,
    borderRadius: 20,
  },

  Box1: {
    width: '50%',
  },

  Box2: {
    width: '50%',
  },


  dropdownBox1: {
    padding: 5,
  },
  dropdownBox2: {
    padding: 5,
  },
  dropdownBox3: {
    padding: 5,
  },
  dropdownBox4: {
    padding: 5,
  },

  dropdown: {
    height: 35,
    borderColor: 'gray',
    borderWidth: 0.5,
    paddingHorizontal: 6,
    fontFamily: 'Montserrat',
  },

  label: {
    backgroundColor: 'white',
    left: 22,
    top: 8,
    zIndex: 999,
    paddingHorizontal: 8,
    fontSize: 14,
    color: '#000',
    fontFamily: 'Montserrat',
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#000',
    fontFamily: 'Montserrat',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#000',
    fontFamily: 'Montserrat',
  },

  inputSearchStyle: {
    height: 35,
    fontSize: 14,
    fontFamily: 'Montserrat',
    color: '#000',
  },
  itemTextStyle: {
    color: '#000',
    fontSize: 14,
    fontFamily: 'Montserrat',
  },
  itemContainerStyle: {
    backgroundColor: '#fff',
  },

  imageone: {
    width: 180,
    height: 180,
    borderRadius: 100, 
  },
  imagetwo: {
    width: 180,
    height: 180,
    borderRadius: 100,
  },
 
  imageone: {
    width: 180,
    height: 180,
    borderRadius: 100,
    borderWidth: 1, // Adjust the width of the border as needed
    borderColor: '#1e8742', // Adjust the color of the border as needed
  },
  imagetwo: {
    width: 180,
    height: 180,
    borderRadius: 100,
    borderWidth: 1, // Adjust the width of the border as needed
    borderColor: '#1e8742', // Adjust the color of the border as needed
  },
  iconContainer: {
    position: 'relative',
    right: 50,
    bottom: '10%',
    transform: [{ translateY: -15 }],
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1e8742',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBackground: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  modalContainer: {
    width: '90%',
    height: '90%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullscreenImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'contain',
  },
  closeButton: {
    position: 'absolute',
    top: 40,
    right: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    padding: 10,
    borderRadius: 20,
  },

});



