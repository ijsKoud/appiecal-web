import type { GraphQLResolveInfo, GraphQLScalarType, GraphQLScalarTypeConfig } from 'graphql';
import type { Context } from '../context.ts';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** Any JSON value, passed on as the service sent it. */
  JSON: { input: unknown; output: unknown; }
};

export type CalendarEntry = {
  __typename?: 'CalendarEntry';
  href: Scalars['String']['output'];
  name: Scalars['String']['output'];
};

export type EntraLink = {
  __typename?: 'EntraLink';
  lastError?: Maybe<Scalars['String']['output']>;
  lastRefreshAt?: Maybe<Scalars['String']['output']>;
  status: EntraStatus;
};

export type EntraStatus =
  | 'DEGRADED'
  | 'LINKED'
  | 'NEEDS_RELINK'
  | 'NOT_LINKED';

export type Mutation = {
  __typename?: 'Mutation';
  /** Called by the web app's callback page with what Google sent back; true when the account is linked. */
  completeGoogleLink: Scalars['Boolean']['output'];
  linkCaldav: Scalars['Boolean']['output'];
  linkEntra: Scalars['Boolean']['output'];
  /** Writes the stored schedule to the calendar again. AH is not asked, so this works while the AH login does not. */
  rewriteCalendar: SyncResult;
  setAutomaticSync: Scalars['Boolean']['output'];
  setCalendar: Scalars['Boolean']['output'];
  /** Syncs the current week and the three after it: AH, then the schedule, then the calendar. */
  syncNow: SyncResult;
  unlinkCaldav: Scalars['Boolean']['output'];
  unlinkEntra: Scalars['Boolean']['output'];
};


export type MutationCompleteGoogleLinkArgs = {
  code: Scalars['String']['input'];
  state: Scalars['String']['input'];
};


export type MutationLinkCaldavArgs = {
  authScope: Scalars['String']['input'];
  authToken: Scalars['String']['input'];
  baseUrl: Scalars['String']['input'];
};


export type MutationLinkEntraArgs = {
  code: Scalars['String']['input'];
};


export type MutationSetAutomaticSyncArgs = {
  enabled: Scalars['Boolean']['input'];
};


export type MutationSetCalendarArgs = {
  href: Scalars['String']['input'];
};

export type Query = {
  __typename?: 'Query';
  /** The href of the calendar the schedule is written to, if one is chosen. */
  activeCalendar?: Maybe<Scalars['String']['output']>;
  automaticSync: Scalars['Boolean']['output'];
  calendarLinked: Scalars['Boolean']['output'];
  /** Calendars that accept events. Only when a calendar account is linked. */
  calendars: Array<CalendarEntry>;
  entraLink: EntraLink;
  /** The AH login page; after logging in the browser lands on an empty page whose URL holds the code. */
  entraLoginUrl: Scalars['String']['output'];
  /** The shifts as the sync reads them: activities attached, departments mapped. Nothing is stored. */
  formattedSchedule: Scalars['JSON']['output'];
  /** Google's consent page; the browser goes there to link a Google calendar. Fails when the server has no Google client. */
  googleAuthorizeUrl: Scalars['String']['output'];
  /** The shifts exactly as AH sends them. Nothing is stored. */
  rawSchedule: Scalars['JSON']['output'];
  /** The shifts stored by the last sync. Both dates are ISO date-times with an offset, at most 92 days apart. */
  shifts: Array<Shift>;
  /** Version of the running GraphQL service */
  version: Scalars['String']['output'];
};


export type QueryFormattedScheduleArgs = {
  endDate: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};


export type QueryRawScheduleArgs = {
  endDate: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};


export type QueryShiftsArgs = {
  endDate: Scalars['String']['input'];
  startDate: Scalars['String']['input'];
};

export type Shift = {
  __typename?: 'Shift';
  departments: Array<Scalars['String']['output']>;
  endDate: Scalars['String']['output'];
  id: Scalars['String']['output'];
  /** ISO date-time with offset */
  startDate: Scalars['String']['output'];
  storeId: Scalars['String']['output'];
};

export type SyncResult = {
  __typename?: 'SyncResult';
  removed: Scalars['Int']['output'];
  written: Scalars['Int']['output'];
};



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = Record<PropertyKey, never>, TParent = Record<PropertyKey, never>, TContext = Record<PropertyKey, never>, TArgs = Record<PropertyKey, never>> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;





/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  Boolean: ResolverTypeWrapper<Scalars['Boolean']['output']>;
  CalendarEntry: ResolverTypeWrapper<CalendarEntry>;
  EntraLink: ResolverTypeWrapper<EntraLink>;
  EntraStatus: EntraStatus;
  Int: ResolverTypeWrapper<Scalars['Int']['output']>;
  JSON: ResolverTypeWrapper<Scalars['JSON']['output']>;
  Mutation: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Query: ResolverTypeWrapper<Record<PropertyKey, never>>;
  Shift: ResolverTypeWrapper<Shift>;
  String: ResolverTypeWrapper<Scalars['String']['output']>;
  SyncResult: ResolverTypeWrapper<SyncResult>;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  Boolean: Scalars['Boolean']['output'];
  CalendarEntry: CalendarEntry;
  EntraLink: EntraLink;
  Int: Scalars['Int']['output'];
  JSON: Scalars['JSON']['output'];
  Mutation: Record<PropertyKey, never>;
  Query: Record<PropertyKey, never>;
  Shift: Shift;
  String: Scalars['String']['output'];
  SyncResult: SyncResult;
};

export type CalendarEntryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['CalendarEntry'] = ResolversParentTypes['CalendarEntry']> = {
  href?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  name?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type EntraLinkResolvers<ContextType = Context, ParentType extends ResolversParentTypes['EntraLink'] = ResolversParentTypes['EntraLink']> = {
  lastError?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  lastRefreshAt?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  status?: Resolver<ResolversTypes['EntraStatus'], ParentType, ContextType>;
};

export interface JsonScalarConfig extends GraphQLScalarTypeConfig<ResolversTypes['JSON'], any> {
  name: 'JSON';
}

export type MutationResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  completeGoogleLink?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationCompleteGoogleLinkArgs, 'code' | 'state'>>;
  linkCaldav?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationLinkCaldavArgs, 'authScope' | 'authToken' | 'baseUrl'>>;
  linkEntra?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationLinkEntraArgs, 'code'>>;
  rewriteCalendar?: Resolver<ResolversTypes['SyncResult'], ParentType, ContextType>;
  setAutomaticSync?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSetAutomaticSyncArgs, 'enabled'>>;
  setCalendar?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType, RequireFields<MutationSetCalendarArgs, 'href'>>;
  syncNow?: Resolver<ResolversTypes['SyncResult'], ParentType, ContextType>;
  unlinkCaldav?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  unlinkEntra?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
};

export type QueryResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  activeCalendar?: Resolver<Maybe<ResolversTypes['String']>, ParentType, ContextType>;
  automaticSync?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  calendarLinked?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  calendars?: Resolver<Array<ResolversTypes['CalendarEntry']>, ParentType, ContextType>;
  entraLink?: Resolver<ResolversTypes['EntraLink'], ParentType, ContextType>;
  entraLoginUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  formattedSchedule?: Resolver<ResolversTypes['JSON'], ParentType, ContextType, RequireFields<QueryFormattedScheduleArgs, 'endDate' | 'startDate'>>;
  googleAuthorizeUrl?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  rawSchedule?: Resolver<ResolversTypes['JSON'], ParentType, ContextType, RequireFields<QueryRawScheduleArgs, 'endDate' | 'startDate'>>;
  shifts?: Resolver<Array<ResolversTypes['Shift']>, ParentType, ContextType, RequireFields<QueryShiftsArgs, 'endDate' | 'startDate'>>;
  version?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type ShiftResolvers<ContextType = Context, ParentType extends ResolversParentTypes['Shift'] = ResolversParentTypes['Shift']> = {
  departments?: Resolver<Array<ResolversTypes['String']>, ParentType, ContextType>;
  endDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  id?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  startDate?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  storeId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
};

export type SyncResultResolvers<ContextType = Context, ParentType extends ResolversParentTypes['SyncResult'] = ResolversParentTypes['SyncResult']> = {
  removed?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  written?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
};

export type Resolvers<ContextType = Context> = {
  CalendarEntry?: CalendarEntryResolvers<ContextType>;
  EntraLink?: EntraLinkResolvers<ContextType>;
  JSON?: GraphQLScalarType;
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  Shift?: ShiftResolvers<ContextType>;
  SyncResult?: SyncResultResolvers<ContextType>;
};

