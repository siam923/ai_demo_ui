"use client";

import React, { createContext, useContext, useState, FC, PropsWithChildren } from "react";
import { v4 as uuidv4 } from "uuid";

// export interface LoggedEvent {
//     id: number;
//     direction: "client" | "server";
//     expanded: boolean;
//     timestamp: string;
//     eventName: string;
//     eventData: Record<string, any>; // can have arbitrary objects logged
//   }
  
// type EventContextValue = {
//   loggedEvents: LoggedEvent[];
//   logClientEvent: (eventObj: Record<string, any>, eventNameSuffix?: string) => void;
//   logServerEvent: (eventObj: Record<string, any>, eventNameSuffix?: string) => void;
//   logHistoryItem: (item: any) => void;
//   toggleExpand: (id: number | string) => void;
// };

const EventContext = createContext(undefined);

export const EventProvider = ({ children }) => {
  const [loggedEvents, setLoggedEvents] = useState([]);

  function addLoggedEvent(direction, eventName, eventData) {
    const id = eventData.event_id || uuidv4();
    setLoggedEvents((prev) => [
      ...prev,
      {
        id,
        direction,
        eventName,
        eventData,
        timestamp: new Date().toLocaleTimeString(),
        expanded: false,
      },
    ]);
  }

  const logClientEvent = (eventObj, eventNameSuffix = "") => {
    const name = `${eventObj.type || ""} ${eventNameSuffix || ""}`.trim();
    addLoggedEvent("client", name, eventObj);
  };

  const logServerEvent = (eventObj, eventNameSuffix = "") => {
    const name = `${eventObj.type || ""} ${eventNameSuffix || ""}`.trim();
    addLoggedEvent("server", name, eventObj);
  };

  const logHistoryItem = (item) => {
    let eventName = item.type;
    if (item.type === 'message') {
      eventName = `${item.role}.${item.status}`;
    }
    if (item.type === 'function_call') {
      eventName = `function.${item.name}.${item.status}`;
    }
    addLoggedEvent('server', eventName, item);
  };

  const toggleExpand = (id) => {
    setLoggedEvents((prev) =>
      prev.map((log) => {
        if (log.id === id) {
          return { ...log, expanded: !log.expanded };
        }
        return log;
      })
    );
  };


  return (
    <EventContext.Provider
      value={{ loggedEvents, logClientEvent, logServerEvent, logHistoryItem, toggleExpand }}
    >
      {children}
    </EventContext.Provider>
  );
};

export function useEvent() {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error("useEvent must be used within an EventProvider");
  }
  return context;
}