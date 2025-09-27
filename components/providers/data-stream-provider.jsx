'use client';

import React, { createContext, useContext, useMemo, useState } from 'react';

const DataStreamContext = createContext(null);

export function DataStreamProvider({
  children,
}) {
  const [dataStream, setDataStream] = useState(
    [],
  );

  const value = useMemo(() => ({ dataStream, setDataStream }), [dataStream]);

  return (
    <DataStreamContext.Provider value={value}>
      {children}
    </DataStreamContext.Provider>
  );
}

export function useDataStream() {
  const context = useContext(DataStreamContext);
  if (!context) {
    throw new Error('useDataStream must be used within a DataStreamProvider');
  }
  return context;
}
