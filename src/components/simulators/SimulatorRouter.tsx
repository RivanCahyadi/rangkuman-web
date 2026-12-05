import React from 'react';
import type { SimulatorId } from '../../types/course';
import { NotationAnatomySimulator } from './NotationAnatomySimulator';
import { RecursionStackSimulator } from './RecursionStackSimulator';
import { MesinKataSimulator } from './MesinKataSimulator';
import { LinkedListSimulator } from './LinkedListSimulator';
import { RecursiveListSimulator } from './RecursiveListSimulator';
import { BinaryTreeSimulator } from './BinaryTreeSimulator';
import { BstSimulator } from './BstSimulator';
import { GraphSimulator } from './GraphSimulator';
import { MultiListTopoSimulator } from './MultiListTopoSimulator';
import { ComplexitySimulator } from './ComplexitySimulator';
import { OsMemorySimulator } from './os/OsMemorySimulator';
import { OsVirtualMemorySimulator } from './os/OsVirtualMemorySimulator';
import { OsMassStorageSimulator } from './os/OsMassStorageSimulator';
import { OsIoSystemsSimulator } from './os/OsIoSystemsSimulator';
import { OsFsInterfaceSimulator } from './os/OsFsInterfaceSimulator';
import { OsFsImplementationSimulator } from './os/OsFsImplementationSimulator';
import { OsProtectionSimulator } from './os/OsProtectionSimulator';
import { OsSecuritySimulator } from './os/OsSecuritySimulator';

interface SimulatorRouterProps {
  simulatorId: SimulatorId;
}

export const SimulatorRouter: React.FC<SimulatorRouterProps> = ({ simulatorId }) => {
  switch (simulatorId) {
    case 'notation-anatomy':
      return <NotationAnatomySimulator />;
    case 'recursion-stack':
      return <RecursionStackSimulator />;
    case 'mesin-kata':
      return <MesinKataSimulator />;
    case 'linked-list':
      return <LinkedListSimulator />;
    case 'recursive-list':
      return <RecursiveListSimulator />;
    case 'binary-tree':
      return <BinaryTreeSimulator />;
    case 'bst':
      return <BstSimulator />;
    case 'graph-reps':
      return <GraphSimulator />;
    case 'multilist-topo':
      return <MultiListTopoSimulator />;
    case 'complexity':
      return <ComplexitySimulator />;
    case 'os-memory':
      return <OsMemorySimulator />;
    case 'os-virtual-memory':
      return <OsVirtualMemorySimulator />;
    case 'os-mass-storage':
      return <OsMassStorageSimulator />;
    case 'os-io-systems':
      return <OsIoSystemsSimulator />;
    case 'os-fs-interface':
      return <OsFsInterfaceSimulator />;
    case 'os-fs-implementation':
      return <OsFsImplementationSimulator />;
    case 'os-protection':
      return <OsProtectionSimulator />;
    case 'os-security':
      return <OsSecuritySimulator />;
  }
};
