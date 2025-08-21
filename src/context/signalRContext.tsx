import { HubConnection, HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { createContext, useContext, useEffect, useReducer } from "react";
import { useStore } from "../store/store";
import { observer } from "mobx-react-lite";

interface CommonState {
    signalrClient: HubConnection | null;
}

export enum ActionType {
    SetSignalRClient,
}

export interface SetSignalRClient {
    type: ActionType.SetSignalRClient;
    payload: HubConnection;
}


export type CommonActions = SetSignalRClient;


interface CommonContextProps {
    signalrState: CommonState;
    SetSignalrClient: (data: HubConnection) => void;
}

const SignalrContext = createContext<CommonContextProps | undefined>(undefined);

const commonReducer = (state: CommonState, action: CommonActions): CommonState => {
    switch (action.type) {
        case ActionType.SetSignalRClient:
            return {
                ...state,
                signalrClient: action.payload
            };
        default:
            return state;
    }
};

const SignalrProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [signalrState, dispatch] = useReducer(commonReducer, {
        signalrClient: null,
    });

    const { commonStore: { token } } = useStore();

    useEffect(() => {

        if (!token) {
            console.error('Token is not set, cannot establish SignalR connection');
            return;
        }

        const hubConnection = new HubConnectionBuilder()
            .withUrl('http://localhost:5043/hubs/' + 'presence', {
                accessTokenFactory: () => token
            })
            .withAutomaticReconnect()
            .configureLogging(LogLevel.Information)
            .build();

        hubConnection.start().catch(error => console.log('Error establishing the connection: ', error));

        hubConnection.on('TestSignalRCaller', (data: string) => {
            console.log('TestSignalRCaller received: ', data);
        })

        SetSignalrClient(hubConnection);

        return () => {
            hubConnection.stop().catch(error => console.log('Error stopping the connection: ', error));
        };
    }, [token])

    const SetSignalrClient = (data: HubConnection) => {
        dispatch({ type: ActionType.SetSignalRClient, payload: data });
    };

    return (
        <SignalrContext.Provider value={{ signalrState, SetSignalrClient }}>
            {children}
        </SignalrContext.Provider>
    )
}

export const SignalrProviderWrapper = observer(SignalrProvider);

export const useSignalrClient = () => {
    const context = useContext(SignalrContext);
    if (!context) {
        throw new Error('useSignalrClient must be used within a SignalrProvider');
    }
    return context;
};