import { gql } from 'graphql-request';

/**
 * Every GraphQL document in the app lives here as static text.
 * User-controlled values are passed as variables, never interpolated.
 */

const BUSINESS_CARD_FIELDS = `
  about
  address
  category {
    name
    image {
      url
    }
  }
  contactPerson
  email
  id
  name
  rating
  images {
    url
  }
`;

export const CATEGORIES = gql`
  query Categories {
    categories {
      bgcolor {
        hex
      }
      id
      name
      icon {
        url
      }
    }
  }
`;

export const TOP_BUSINESS_IN_CATEGORY = gql`
  query TopBusinessInCategory($name: String!) {
    businessLists(
      where: { category: { name: $name }, rating_not: null }
      orderBy: rating_DESC
      first: 1
    ) {
      ${BUSINESS_CARD_FIELDS}
      phoneNumber
    }
  }
`;

export const BUSINESSES_BY_CATEGORY = gql`
  query BusinessesByCategory($category: String!) {
    businessLists(where: { category: { name: $category } }) {
      ${BUSINESS_CARD_FIELDS}
    }
  }
`;

export const BUSINESS_BY_ID = gql`
  query BusinessById($id: ID!) {
    businessList(where: { id: $id }) {
      about
      address
      category {
        name
      }
      contactPerson
      email
      id
      rating
      name
      images {
        url
      }
      feedback {
        pRating
      }
      recentFeedback: feedback(orderBy: date_DESC, first: 3) {
        pRating
        comment
        date
        client {
          fullName
        }
      }
    }
  }
`;

export const FEEDBACK_IDS_FOR_BUSINESS = gql`
  query FeedbackIdsForBusiness($businessId: ID!) {
    feedbacks(where: { businessList: { id: $businessId } }, first: 1000) {
      id
    }
  }
`;

export const FEEDBACK_RATINGS_FOR_BUSINESS = gql`
  query FeedbackRatingsForBusiness($businessId: ID!) {
    businessList(where: { id: $businessId }) {
      feedback(first: 1000) {
        pRating
      }
    }
  }
`;

export const BOOKED_SLOTS = gql`
  query BookedSlots($businessId: ID!, $date: String!) {
    bookings(where: { businessList: { id: $businessId }, date: $date }) {
      date
      time
    }
  }
`;

export const BOOKING_HISTORY = gql`
  query BookingHistory($userEmail: String!) {
    bookings(where: { userEmail: $userEmail }, orderBy: publishedAt_DESC) {
      businessList {
        name
        images {
          url
        }
        contactPerson
        address
      }
      date
      time
    }
  }
`;

export const CLIENT_BY_EMAIL = gql`
  query ClientByEmail($email: String!) {
    clients(where: { email: $email }, first: 1) {
      id
    }
  }
`;

export const CREATE_CLIENT = gql`
  mutation CreateClient(
    $email: String!
    $firstName: String!
    $lastName: String!
    $fullName: String!
  ) {
    createClient(
      data: {
        email: $email
        firstName: $firstName
        lastName: $lastName
        fullName: $fullName
      }
    ) {
      id
    }
  }
`;

export const PUBLISH_CLIENT = gql`
  mutation PublishClient($id: ID!) {
    publishClient(where: { id: $id }) {
      id
    }
  }
`;

export const CREATE_BOOKING = gql`
  mutation CreateBooking(
    $businessId: ID!
    $date: String!
    $time: String!
    $userEmail: String!
    $userName: String!
  ) {
    createBooking(
      data: {
        bookingStatus: booked
        businessList: { connect: { id: $businessId } }
        date: $date
        time: $time
        userEmail: $userEmail
        userName: $userName
      }
    ) {
      id
    }
  }
`;

export const PUBLISH_BOOKING = gql`
  mutation PublishBooking($id: ID!) {
    publishBooking(where: { id: $id }) {
      id
    }
  }
`;

export const CREATE_FEEDBACK_AND_UPDATE_RATING = gql`
  mutation CreateFeedback(
    $rating: Float!
    $comment: String!
    $businessId: ID!
    $clientId: ID!
    $newAvgRating: Float!
  ) {
    createFeedback(
      data: {
        pRating: $rating
        comment: $comment
        businessList: { connect: { id: $businessId } }
        client: { connect: { id: $clientId } }
      }
    ) {
      id
    }
    updateBusinessList(where: { id: $businessId }, data: { rating: $newAvgRating }) {
      id
    }
    publishBusinessList(where: { id: $businessId }) {
      id
    }
  }
`;

export const PUBLISH_FEEDBACK = gql`
  mutation PublishFeedback($id: ID!) {
    publishFeedback(where: { id: $id }) {
      id
    }
  }
`;

export const FEEDBACK_COUNT_FOR_CLIENT = gql`
  query FeedbackCountForClient($clientId: ID!) {
    feedbacks(where: { client: { id: $clientId } }, first: 1000) {
      id
    }
  }
`;

export const CATEGORY_ID_BY_NAME = gql`
  query CategoryIdByName($name: String!) {
    categories(where: { name: $name }, first: 1) {
      id
    }
  }
`;

export const CREATE_BUSINESS_LIST = gql`
  mutation CreateBusinessList(
    $name: String!
    $contactPerson: String!
    $city: String!
    $phoneNumber: String!
    $address: String!
    $about: String!
    $email: String!
    $categoryId: ID!
  ) {
    createBusinessList(
      data: {
        name: $name
        contactPerson: $contactPerson
        city: $city
        phoneNumber: $phoneNumber
        address: $address
        about: $about
        email: $email
        category: { connect: { id: $categoryId } }
      }
    ) {
      id
      name
    }
  }
`;

export const PUBLISH_BUSINESS_LIST = gql`
  mutation PublishBusinessList($id: ID!) {
    publishBusinessList(where: { id: $id }) {
      id
    }
  }
`;

/**
 * The filter query has optional conditions. The query *text* is assembled only
 * from fixed fragments chosen by which filters are present; the filter values
 * themselves always travel as variables.
 */
export function buildFilteredBusinessesQuery({ category, city, rating }) {
  const definitions = [];
  const conditions = [];
  const variables = {};

  if (category) {
    definitions.push('$category: String!');
    conditions.push('category: { name: $category }');
    variables.category = category;
  }
  if (city) {
    definitions.push('$city: String!');
    conditions.push('address_contains: $city');
    variables.city = city;
  }
  if (rating) {
    definitions.push('$rating: Float!');
    conditions.push('rating_gte: $rating');
    variables.rating = rating;
  }

  const defs = definitions.length ? `(${definitions.join(', ')})` : '';
  const where = conditions.length ? `(where: { ${conditions.join(', ')} })` : '';

  const query = gql`
    query FilteredBusinesses${defs} {
      businessLists${where} {
        ${BUSINESS_CARD_FIELDS}
      }
    }
  `;

  return { query, variables };
}
