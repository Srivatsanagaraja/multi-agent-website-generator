import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { 
  ChakraProvider, 
  Box, 
  Text, 
  Input, 
  Button, 
  VStack, 
  HStack, 
  Container, 
  Flex, 
  IconButton, 
  useColorMode,
  useColorModeValue,
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerOverlay,
  DrawerContent,
  DrawerCloseButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  Avatar,
  Divider,
  Textarea,
  Tooltip,
  Spinner,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  useDisclosure,
  CloseButton,
  createStandaloneToast
} from '@chakra-ui/react';
import { SunIcon, MoonIcon, AddIcon, SettingsIcon, ChatIcon, ExternalLinkIcon, HamburgerIcon } from '@chakra-ui/icons';
import { FiSend, FiMenu, FiPlus, FiMessageSquare } from 'react-icons/fi';

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';
const toast = createStandaloneToast();

// Axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with a status other than 2xx
      const { status, data } = error.response;
      
      if (status === 401) {
        // Handle unauthorized
        toast({
          title: 'Unauthorized',
          description: 'Please log in to continue',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else if (status === 404) {
        // Handle not found
        toast({
          title: 'Not Found',
          description: 'The requested resource was not found',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else if (status >= 500) {
        // Handle server errors
        toast({
          title: 'Server Error',
          description: 'An error occurred on the server. Please try again later.',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      } else if (data && data.message) {
        // Handle custom error messages from server
        toast({
          title: 'Error',
          description: data.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      }
    } else if (error.request) {
      // The request was made but no response was received
      toast({
        title: 'Network Error',
        description: 'Unable to connect to the server. Please check your internet connection.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } else {
      // Something happened in setting up the request
      toast({
        title: 'Error',
        description: 'An unexpected error occurred. Please try again.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
    return Promise.reject(error);
  }
);
const theme = {
  config: {
    initialColorMode: 'dark',
    useSystemColorMode: false,
  },
  styles: {
    global: (props) => ({
      body: {
        bg: props.colorMode === 'dark' ? 'gray.900' : 'gray.50',
        color: props.colorMode === 'dark' ? 'white' : 'gray.800',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif"
      },
      '::-webkit-scrollbar': {
        width: '6px',
        height: '6px',
      },
      '::-webkit-scrollbar-track': {
        background: 'transparent',
      },
      '::-webkit-scrollbar-thumb': {
        background: props.colorMode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
        borderRadius: '3px',
      },
    }),
  },
  colors: {
    brand: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e',
    },
  },
};

const ChatMessage = ({ message, isUser, isError = false }) => {
  const bgColor = useColorModeValue(isUser ? 'brand.500' : 'gray.100', isUser ? 'brand.600' : 'gray.700');
  const textColor = useColorModeValue(isUser ? 'white' : 'gray.800', isUser ? 'white' : 'gray.100');
  
  return (
    <Flex direction="column" w="full" mb={4}>
      <Flex maxW="90%" alignSelf={isUser ? 'flex-end' : 'flex-start'} gap={3}>
        {!isUser && (
          <Avatar size="sm" name="AI" bg="brand.500" color="white" />
        )}
        <Box
          bg={isError ? 'red.50' : bgColor}
          color={isError ? 'red.700' : textColor}
          px={4}
          py={2}
          borderRadius="lg"
          borderTopLeftRadius={isUser ? 'lg' : '4px'}
          borderTopRightRadius={isUser ? '4px' : 'lg'}
          boxShadow="sm"
          borderLeft={isError ? '2px solid' : 'none'}
          borderLeftColor={isError ? 'red.500' : 'transparent'}
        >
          <Text whiteSpace="pre-line">{message}</Text>
        </Box>
        {isUser && (
          <Avatar size="sm" name="User" bg="gray.400" color="white" />
        )}
      </Flex>
    </Flex>
  );
};

const Sidebar = ({ isOpen, onClose, onNewChat, colorMode, toggleColorMode }) => {
  const { colorMode, toggleColorMode } = useColorMode();
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  
  return (
    <Drawer isOpen={isOpen} placement="left" onClose={onClose}>
      <DrawerOverlay />
      <DrawerContent bg={bgColor} borderRight="1px" borderColor={borderColor}>
        <DrawerCloseButton mt={2} />
        <DrawerHeader borderBottomWidth="1px" borderColor={borderColor}>
          <Flex align="center" gap={2}>
            <Box w={6} h={6} bg="brand.500" borderRadius="md" display="flex" alignItems="center" justifyContent="center">
              <ChatIcon color="white" boxSize={3} />
            </Box>
            <Text fontWeight="semibold">Chat History</Text>
          </Flex>
        </DrawerHeader>
        <DrawerBody p={0}>
          <VStack align="stretch" p={2} spacing={1}>
            <Button
              leftIcon={<AddIcon />}
              colorScheme="brand"
              variant="ghost"
              justifyContent="flex-start"
              size="sm"
              borderRadius="md"
              onClick={onNewChat}
            >
              New Chat
            </Button>
            <Divider my={2} />
            <VStack align="stretch" spacing={1} overflowY="auto" maxH="calc(100vh - 180px)">
              {/* Chat history items would go here */}
              <Button
                variant="ghost"
                justifyContent="flex-start"
                size="sm"
                borderRadius="md"
                leftIcon={<MessageSquare size={16} />}
                isActive
              >
                Current Chat
              </Button>
            </VStack>
          </VStack>
          <Box position="absolute" bottom={0} left={0} right={0} p={4} borderTopWidth="1px" borderColor={borderColor}>
            <Button
              leftIcon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
              onClick={() => {
                toggleColorMode();
              }}
              variant="ghost"
              size="sm"
              w="full"
              justifyContent="flex-start"
            >
              {colorMode === 'light' ? 'Dark Mode' : 'Light Mode'}
            </Button>
            <Button
              leftIcon={<SettingsIcon />}
              variant="ghost"
              size="sm"
              mt={2}
              w="full"
              justifyContent="flex-start"
            >
              Settings
            </Button>
          </Box>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
};

function App() {
  const [messages, setMessages] = useState([
    { text: 'Hello! I\'m your AI assistant. How can I help you today?', sender: 'bot' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [connectionError, setConnectionError] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { colorMode, toggleColorMode } = useColorMode();
  
  const bgColor = useColorModeValue('white', 'gray.800');
  const borderColor = useColorModeValue('gray.200', 'gray.700');
  const inputBg = useColorModeValue('white', 'gray.700');
  const sidebarBg = useColorModeValue('white', 'gray.800');
  const chatBg = useColorModeValue('gray.50', 'gray.900');
  
  // Check backend connection on component mount
  useEffect(() => {
    const checkBackendConnection = async () => {
      try {
        await api.get('/test');
        setIsConnected(true);
        setConnectionError(null);
      } catch (error) {
        console.error('Backend connection error:', error);
        setIsConnected(false);
        setConnectionError('Unable to connect to the server. Please make sure the backend is running.');
      }
    };
    
    checkBackendConnection();
    inputRef.current?.focus();
    
    // Set up periodic connection check
    const interval = setInterval(checkBackendConnection, 30000); // Check every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { text: input, sender: 'user' };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await api.post('/chat', { message: input });
      
      if (response.data && response.data.response) {
        setMessages(prev => [...prev, { text: response.data.response, sender: 'bot' }]);
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      // Error is already handled by the interceptor
      
      // Add error message to chat
      setMessages(prev => [...prev, { 
        text: 'Sorry, I encountered an error. Please try again later.', 
        sender: 'bot',
        isError: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  
  const clearChat = () => {
    setMessages([{ text: 'Hello! I\'m your AI assistant. How can I help you today?', sender: 'bot' }]);
  };

  return (
    <ChakraProvider theme={theme}>
      <Box display="flex" minH="100vh" bg={useColorModeValue('gray.50', 'gray.900')}>
        {/* Mobile Sidebar */}
        <Sidebar 
          isOpen={isOpen} 
          onClose={onClose} 
          onNewChat={clearChat}
          colorMode={colorMode}
          toggleColorMode={toggleColorMode}
        />
        
        {/* Desktop Sidebar */}
        <Box
          display={{ base: 'none', md: 'flex' }}
          w="260px"
          bg={sidebarBg}
          borderRight="1px"
          borderColor={borderColor}
          flexDirection="column"
          position="fixed"
          top={0}
          left={0}
          bottom={0}
          zIndex={10}
        >
          <Flex direction="column" h="full">
            <Box p={4} borderBottom="1px" borderColor={borderColor}>
              <Flex align="center" gap={2}>
                <Box w={8} h={8} bg="brand.500" borderRadius="md" display="flex" alignItems="center" justifyContent="center">
                  <ChatIcon color="white" boxSize={4} />
                </Box>
                <Text fontSize="lg" fontWeight="semibold">Multi-Agent AI</Text>
              </Flex>
            </Box>
            
            <Button
              leftIcon={<AddIcon />}
              colorScheme="brand"
              variant="ghost"
              justifyContent="flex-start"
              size="sm"
              m={2}
              borderRadius="md"
              onClick={clearChat}
            >
              New Chat
            </Button>
            
            <Box flex="1" overflowY="auto" px={2} py={1}>
              <Text fontSize="xs" fontWeight="medium" color="gray.500" px={3} py={2}>
                Recent Chats
              </Text>
              <VStack align="stretch" spacing={1}>
                <Button
                  variant="ghost"
                  justifyContent="flex-start"
                  size="sm"
                  borderRadius="md"
                  leftIcon={<ChatIcon boxSize={4} />}
                  isActive
                >
                  Current Chat
                </Button>
              </VStack>
            </Box>
            
            <Box p={3} borderTop="1px" borderColor={borderColor}>
              <Button
                leftIcon={colorMode === 'light' ? <MoonIcon /> : <SunIcon />}
                onClick={toggleColorMode}
                variant="ghost"
                size="sm"
                w="full"
                justifyContent="flex-start"
              >
                {colorMode === 'light' ? 'Dark Mode' : 'Light Mode'}
              </Button>
              <Button
                leftIcon={<SettingsIcon />}
                variant="ghost"
                size="sm"
                mt={2}
                w="full"
                justifyContent="flex-start"
              >
                Settings
              </Button>
            </Box>
          </Flex>
        </Box>

        {/* Main Content */}
        <Box flex="1" ml={{ base: 0, md: '260px' }} display="flex" flexDirection="column" h="100vh">
          {/* Mobile Header */}
          <Box
            display={{ base: 'flex', md: 'none' }}
            p={3}
            borderBottom="1px"
            borderColor={borderColor}
            bg={bgColor}
            alignItems="center"
            zIndex={5}
          >
            <IconButton
              icon={<HamburgerIcon />}
              variant="ghost"
              onClick={onOpen}
              aria-label="Open menu"
              mr={2}
            />
            <Text fontSize="lg" fontWeight="semibold">Multi-Agent AI</Text>
          </Box>

          {/* Chat Area */}
          <Box
            flex="1"
            overflowY="auto"
            p={4}
            bg={chatBg}
            css={{
              '&::-webkit-scrollbar': {
                width: '6px',
              },
              '&::-webkit-scrollbar-track': {
                background: 'transparent',
              },
              '&::-webkit-scrollbar-thumb': {
                background: colorMode === 'dark' ? 'rgba(255, 255, 255, 0.2)' : 'rgba(0, 0, 0, 0.1)',
                borderRadius: '3px',
              },
            }}
          >
            <Container maxW="4xl" px={0}>
              <VStack spacing={4} align="stretch" pb={24}>
                {messages.map((message, index) => (
                  <ChatMessage
                    key={index}
                    message={message.text}
                    isUser={message.sender === 'user'}
                    isError={message.isError}
                  />
                ))}
                {isLoading && (
                  <Flex align="center" justify="flex-start" gap={3} mb={4}>
                    <Avatar size="sm" name="AI" bg="brand.500" color="white" />
                    <Box
                      bg={useColorModeValue('gray.100', 'gray.700')}
                      px={4}
                      py={2}
                      borderRadius="lg"
                      maxW="80%"
                    >
                      <HStack>
                        <Spinner size="sm" mr={2} />
                        <Text>Thinking...</Text>
                      </HStack>
                    </Box>
                  </Flex>
                )}
                <div ref={messagesEndRef} />
              </VStack>
            </Container>
          </Box>

          {/* Connection Status */}
          {!isConnected && connectionError && (
            <Alert status="error" variant="solid" borderRadius="none" justifyContent="center">
              <AlertIcon />
              <AlertTitle mr={2}>Connection Error:</AlertTitle>
              <AlertDescription>{connectionError}</AlertDescription>
            </Alert>
          )}

          {/* Input Area */}
          <Box
            borderTop="1px"
            borderColor={borderColor}
            bg={bgColor}
            p={4}
            position="sticky"
            bottom={0}
          >
            <Container maxW="4xl" px={0}>
              <VStack spacing={3}>
                <HStack w="full">
                  <Textarea
                    ref={inputRef}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={isConnected ? "Type your message..." : "Connecting to server..."}
                    bg={inputBg}
                    borderColor={borderColor}
                    _hover={{ borderColor: 'brand.300' }}
                    _focus={{
                      borderColor: 'brand.500',
                      boxShadow: '0 0 0 1px var(--chakra-colors-brand-500)',
                    }}
                    resize="none"
                    rows={1}
                    maxRows={5}
                    isDisabled={!isConnected || isLoading}
                  />
                  <Button
                    colorScheme="brand"
                    onClick={handleSend}
                    isLoading={isLoading}
                    loadingText="Sending"
                    isDisabled={!input.trim() || !isConnected}
                    px={6}
                    h="full"
                  >
                    Send
                  </Button>
                </HStack>
                <Text fontSize="xs" color="gray.500" textAlign="center">
                  Multi-Agent AI can make mistakes. Consider checking important information.
                </Text>
              </VStack>
            </Container>
          </Box>
        </Box>
      </Box>
    </ChakraProvider>
  );
};

export default App;
