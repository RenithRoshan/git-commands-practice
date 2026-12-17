
import { Lead } from "@/app/ui/components/home/assistant/types";
import { mapBackendLeadToFrontend, mapBackendSummaryToFrontend } from "./leadService";
import { useAuth } from "@/context/AuthContext";
import { srvcErrorToast } from "@/lib/utils/helpers";

const SERVER_URL = 'https://qtick-svc-du97k.ondigitalocean.app/agent/chat';
const LOCAL_URL = 'http://localhost:8081/agent/chat';

export type GeminiResponse = {
  text: string;
  toolResult?: {
    type: 'lead_created' | 'lead_list' | 'summary';
    payload: any;
  };
};

export interface ApiConfig {
  businessId: string;
  name: string;
  token: string;
  mode: 'local' | 'server';
}

/**
 * Sends the user message to the Python Backend Agent.
 * Expects the backend to return a JSON with { type, response_text, response_value }
 */
export const sendMessageToGemini = async (message: string, config: ApiConfig): Promise<GeminiResponse> => {
  const url = config.mode === 'local' ? LOCAL_URL : SERVER_URL;


  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.token}`
      },
      // Backend expects "request - as prompt str" and business_id in the body
      body: JSON.stringify({ 
        prompt: message,
        business_id: config.businessId
      })
    });

    if (!response.ok) {
      srvcErrorToast({ message: `${response.status}` });
      throw new Error(`Server error: ${response.status}`);
    }

    const data = await response.json();
    
    // Backend Response Structure:
    // {
    //    prompt: str,
    //    type: 'list_leads' | 'create_lead' | 'daily_summary' | 'chat',
    //    response_text: str,
    //    response_value: any
    // }

    let toolResult: any;
    const responseType = data.type;
    const responseValue = data.response_value;

    // Map Backend 'type' to Frontend 'toolResult'
    if (responseType === 'list_leads' && Array.isArray(responseValue)) {
      toolResult = {
        type: 'lead_list',
        payload: responseValue.map(mapBackendLeadToFrontend)
      };
    } else if (responseType === 'create_lead') {
      // Assuming response_value is the created lead object
      toolResult = {
        type: 'lead_created',
        payload: mapBackendLeadToFrontend(responseValue)
      };
    } else if (responseType === 'daily_summary') {
      toolResult = {
        type: 'summary',
        payload: mapBackendSummaryToFrontend(responseValue)
      };
    }
    // Note: If type is 'chat' or unknown, we just return the text.

    return {
      text: data.response_text || "Done.",
      toolResult: toolResult as any
    };

  } catch (error) {
    console.error("Agent API Error:", error);
    return {
      text: `Connection failed to ${config.mode === 'local' ? 'Localhost (8081)' : 'Cloud Server'}. Please check settings (ID: ${config.businessId}) and ensure the server is accessible.`
    };
  }
};

// Kept for compatibility if called elsewhere, but no longer initializes GenAI
export const initializeChat = () => {
  return true; 
};

export type ToolResult =
  | { type: 'lead_list'; payload: Lead[] }
  | undefined;