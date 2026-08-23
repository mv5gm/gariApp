import { StyleSheet } from 'react-native';

const colors = {
  primary: '#3b298d',
  secondary: '#e3660a',
  white: '#ffffff',
  gray: '#cccccc',
  blue: '#2f9cf0',
};

const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.white,
    width: '100%',
    maxWidth: 400,
    padding: 0,
    margin:'auto',
  },
  containerSmall: {
    flex: 1,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  containerSecondary: {
    alignItems:'center',
    marginBottom:10,
    padding:15,
  },
  text: {
    fontSize: 15,
    margin: 10,
    textAlign: 'center',
    fontFamily: 'helvetica',
  },
  textSmall: {
    fontSize: 14,
    margin: 10,
    textAlign: 'center',
    fontFamily: 'arial',
  },
  label: {
    alignSelf: 'flex-start',
    marginLeft: 10,
    fontSize: 14,
    color: 'grey',
    fontFamily: 'arial',
  },
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    width: '100%',
    margin: 10,
    padding: 10,
    borderRadius: 5,
  },
  select: {
    width: '100%',
    margin: 5,
    borderRadius: 5,
    borderColor: 'gray',
    borderWidth: 1,
    padding: 0,
    fontSize: 10,
  },
    link: {
    margin: 20,
    color: 'blue',
    textDecorationLine: 'underline',
  },
  button: {
    backgroundColor: colors.primary,
    padding: 15,
    borderRadius: 5,
    margin: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  itemMenu: {
    padding: 10,
    margin: 5,
    borderColor: colors.gray,
    borderWidth: 1,
    borderRadius: 5,
    fontSize: 12,
    color: colors.white,
    backgroundColor: colors.primary,
  },
  banner: {
    width: '100%',
    padding: 5,
    borderBottomColor: colors.gray,
    borderBottomWidth: 1,
    marginBottom: 5,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    backgroundColor: colors.primary,
  },
  hr: {
    borderBottomColor:'gray',
    borderBottomWidth:1,
    width:'100%',
    marginBottom:20,
  },
  title: {
    textAlign:'left',
    fontSize: 20,
    color:'gray',
    marginBottom: 10,
  },
  botonList: {
    padding: 8,
    margin: 5,
    borderRadius: 5,
    fontSize: 12,
    color: colors.white,
    backgroundColor: colors.primary,
  }, 
  itemList:{
    borderWidth:1,
    borderColor:'#ddd',
    padding:10,
    marginVertical:6,
    borderRadius:6,
    flexDirection:'row'
  }
});

export { colors };
export default globalStyles;
