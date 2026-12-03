import { StyleSheet } from 'react-native';

const GlobalStyles = StyleSheet.create({
  container: {
     flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    backgroundColor: 'white',
    paddingLeft:15,
    paddingRight:15,
  },
  text: {
    fontSize: 20,
    color: '#000',
    fontFamily: 'Onest-Regular', 
  },

  HeaderView:{
    paddingTop:25,
    paddingBottom:20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    backgroundColor: '#fff',
    marginBottom: 10,
  },
  UserText:{
    fontSize: 24,
    fontWeight: 'bold',
    color: '#8C3BE2',
    fontFamily: 'Onest-Regular', // Apply font family if needed
  },
  ProfileIMG:{
    width: 35, // Adjust image size
    height: 35,
    borderRadius: 20,
  },
    // Button View One

    ButtonView: {
      width : '98%',
      alignItems: 'center',
      paddingVertical: 10,
      backgroundColor: '#9747FF',
      paddingHorizontal: 20,
      borderRadius: 5, // Rounded corners
      borderWidth: 1, // Border thickness
      borderColor: '#8C3BE2', // Darker purple border color
    },
    ButtonTxt: {
      alignItems: 'center', // Centers horizontally
      fontSize: 16,
      color: '#fff',
      fontFamily: 'Onest-Regular',
    },

    // Button View One

    ButtonViewRd: {
      width : '98%',
      alignItems: 'center',
      paddingVertical: 10,
      backgroundColor: '#EDA9F8',
      paddingHorizontal: 20,
      borderRadius: 5, // Rounded corners
      borderWidth: 0, // Border thickness
    
    },
    ButtonTxtRd: {
      alignItems: 'center', // Centers horizontally
      fontSize: 16,
      color: '#fff',
      fontFamily: 'Onest-Regular',
    },

    //  Box-Shadow
    BoxCard: {
      paddingLeft: 15,
      paddingRight:15,
      paddingTop:20,
      paddingBottom: 20,
      marginBottom:15,
      borderColor: '#F6D5FB', // Light gray border color
      borderRadius: 8, // Rounded corners
      borderWidth: 1, // Border thickness
      shadowColor: "#F6D5FB",
      shadowOffset: { width: 0, height: 10},
      shadowOpacity:  0.22,
      shadowRadius: 10.24,
      elevation: 1,
      
    },
    dotIMG:{
      // paddingBottom:20,
      marginBottom:20,
    },

    scrollContainer: {
      flexGrow: 1, // Ensures the content can expand and scroll
      padding: 0, // Adds some spacing around the content
      paddingBottom: 80, // Extra space at the bottom to prevent overlap with absolute elements
      backgroundColor: '#fff', // Optional: Adjust background color
    },
    TabContainer: {
      flex: 1,
     backgroundColor: 'white',
     paddingLeft:15,
     paddingRight:15,
   },

      // Bottom Tab CSS
    tabBar: {
      backgroundColor: '#FFF', // White background
      borderTopWidth: 1, // Top border
      borderTopColor: '#8C3BE2', // Border color
      // height: 70, // Adjust height
      paddingBottom: 0, // Adjust bottom padding
      borderColor: '#F6D5FB', // Light gray border color
      borderRadius: 8, // Rounded corners
      borderWidth: 1, // Border thickness
      shadowColor: "#F6D5FB",
      shadowOffset: { width: 0, height: 10},
      shadowOpacity:  0.22,
      shadowRadius: 10.24,
      elevation: 1,
      paddingLeft:15,
      paddingRight:15,
      marginBottom:0,

    },
    tabLabel: {
      fontSize: 10, // Larger font size
      fontFamily: 'Onest-SemiBold', // Custom font
      fontWeight:'200',
      // color:'#fff',
      
    },
    LineImage2: {
      width: '100%', // Makes the image span the full width
      // position: 'absolute', // Fixes it at the bottom
      // bottom: 0, // Positions it at the very bottom
      // left: 0,
      // zIndex: -1,  // Send the image to the background
    },

});

export default GlobalStyles;
