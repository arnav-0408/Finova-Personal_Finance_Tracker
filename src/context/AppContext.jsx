import { createContext, useContext, useReducer, useEffect } from 'react';
import { genTx } from '../utils/data';

const AppContext = createContext(null);

const SEED_TXS = genTx(60);

function reducer(state, action) {
  switch (action.type) {
    case 'SET_ROLE':
      return { ...state, role: action.payload };
    case 'TOGGLE_DARK':
      return { ...state, darkMode: !state.darkMode };
    case 'SET_FILTER':
      return { ...state, filter: { ...state.filter, ...action.payload } };
    case 'ADD_TX':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'EDIT_TX':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'DELETE_TX':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case 'SET_MODAL':
      return { ...state, modal: action.payload };
    case 'UPDATE_SETTINGS':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    default:
      return state;
  }
}

const defaultState = {
  transactions: SEED_TXS,
  role: 'admin',
  darkMode: true,
  modal: null,
  filter: { type: 'all', category: 'all', search: '', sort: 'date-desc' },
  settings: {
    currency: 'INR',
    name: 'Alex Kumar',
    email: 'alex@finova.app',
    savingsGoal: 30,
    monthlyBudget: 50000,
    notifications: true,
  },
};

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, () => {
    try {
      const saved = localStorage.getItem('finova_v2');
      if (saved) {
        const p = JSON.parse(saved);
        return {
          ...defaultState,
          ...p,
          modal: null,
          filter: { type: 'all', category: 'all', search: '', sort: 'date-desc' },
        };
      }
    } catch {}
    return defaultState;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'finova_v2',
        JSON.stringify({
          transactions: state.transactions,
          role: state.role,
          darkMode: state.darkMode,
          settings: state.settings,
        })
      );
    } catch {}
  }, [state.transactions, state.role, state.darkMode, state.settings]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}

export default AppContext;
