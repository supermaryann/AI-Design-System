// Public API of @ds/ui. Anything not listed here is internal.
import type { Components } from '@ds/core';
import { Badge } from './Badge';
import { Icon } from './Icon';
import { ProgressBar } from './ProgressBar';
import { Skeleton } from './Skeleton';
import { Spinner } from './Spinner';
import { Text } from './Text';

// Checks every component against its contract, including any platform files added later.
({ Badge, Icon, ProgressBar, Skeleton, Spinner, Text }) satisfies Components;

export { Badge, Icon, ProgressBar, Skeleton, Spinner, Text };
