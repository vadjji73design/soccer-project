<template>
  <v-container fluid class="events-wrapper">
    <v-row no-gutters class="nav-header">
      <v-col class="nav-crumbs">
        <span class="text-caption">Турниры > {{ selectedCompetition }}</span>
      </v-col>
    </v-row>

    <v-row class="section-header">
      <v-col>
        <h2 class="text-h4 font-weight-bold mb-4">Список событий</h2>
      </v-col>
    </v-row>

    <v-row v-if="isDataLoading" justify="center" class="loading-spinner-row">
      <v-progress-linear color="secondary" indeterminate class="loading-spinner" />
    </v-row>

    <v-row v-else class="filter-controls">
      <v-col cols="12">
        <v-dialog v-model="filterDialog" max-width="800">
          <template #activator="{ props }">
            <v-btn v-bind="props" color="primary" variant="outlined" class="filter-btn">
              <v-icon start>mdi-filter-variant</v-icon>
              Выбрать диапазон дат
            </v-btn>
          </template>
          <v-card class="pa-4">
            <v-card-title class="text-h6 font-weight-bold">Фильтрация событий по дате</v-card-title>
            <v-card-text>
              <v-row justify="space-around">
                <v-col cols="12" md="6">
                  <v-date-picker v-model="startDate" header="Начало периода" color="accent" />
                </v-col>
                <v-col cols="12" md="6">
                  <v-date-picker v-model="endDate" header="Конец периода" color="accent" />
                </v-col>
              </v-row>
            </v-card-text>
            <v-card-actions class="justify-end">
              <v-btn color="grey" variant="text" @click="resetDateRange">Сброс</v-btn>
              <v-btn color="primary" variant="flat" @click="filterDialog = false">Готово</v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-col>
    </v-row>

    <v-row v-if="filteredEvents.length > 0" class="events-list mt-8">
      <v-col cols="12">
        <v-card flat rounded="lg">
          <v-table class="events-table-styled">
            <thead>
              <tr>
                <th v-for="header in headers" :key="header.key" class="text-left font-weight-bold text-uppercase">
                  {{ header.title }}
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in filteredEvents" :key="item.id" class="event-row">
                <td>{{ new Date(item.utcDate).toLocaleString() }}</td>
                <td>
                  <v-chip :color="getMatchStatusColor(item.status)" size="small" variant="flat">
                    {{ getMatchStatusLabel(item.status) }}
                  </v-chip>
                </td>
                <td>
                  <span class="font-weight-bold">{{ item.homeTeam?.name }}</span> vs
                  <span class="font-weight-light">{{ item.awayTeam?.name }}</span>
                </td>
                <td>
                  <span v-if="item.status === 'FINISHED'">
                    <b>{{ item.score?.fullTime.home }}</b> : <b>{{ item.score?.fullTime.away }}</b>
                    <small class="ml-2">(1T: {{ item.score?.halfTime.home }} - {{ item.score?.halfTime.away }})</small>
                  </span>
                  <span v-else>-</span>
                </td>
              </tr>
            </tbody>
          </v-table>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-else-if="!isDataLoading" justify="center" class="mt-8">
      <v-col cols="12" class="text-center">
        <v-card class="pa-6 no-events-info" flat>
          <v-icon color="info" size="50">mdi-information</v-icon>
          <div class="text-subtitle-1 mt-2">Нет событий в выбранном диапазоне.</div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api'

const route = useRoute()
const startDate = ref(null)
const endDate = ref(null)
const selectedCompetition = ref(null)
const eventList = ref([])
const isDataLoading = ref(false)
const filterDialog = ref(false)

const headers = [
  { key: 'utcDate', title: 'Дата и время', sortable: false },
  { key: 'status', title: 'Статус', sortable: false },
  { key: 'teams', title: 'Участники', sortable: false },
  { key: 'score', title: 'Итог', sortable: false }
]

const filteredEvents = computed(() => {
  if (!startDate.value || !endDate.value) return eventList.value
  const from = new Date(startDate.value).setHours(0, 0, 0, 0)
  const to = new Date(endDate.value).setHours(23, 59, 59, 999)

  return eventList.value.filter(event => {
    const eventDate = new Date(event.utcDate).getTime()
    return eventDate >= from && eventDate <= to
  })
})

const resetDateRange = () => {
  startDate.value = null
  endDate.value = null
}

const getMatchStatusLabel = (status) => {
  const statusMap = {
    FINISHED: 'Завершён',
    SCHEDULED: 'Запланирован',
    LIVE: 'В прямом эфире',
    IN_PLAY: 'В игре',
    PAUSED: 'Пауза',
    POSTPONED: 'Отложен',
    SUSPENDED: 'Приостановлен',
    CANCELED: 'Отменён',
    TIMED: 'В процессе'
  }
  return statusMap[status] || status
}

const getMatchStatusColor = (status) => {
  const statusMap = {
    FINISHED: 'success',
    SCHEDULED: 'blue-grey-lighten-2',
    LIVE: 'red-darken-2',
    IN_PLAY: 'orange-lighten-1',
    PAUSED: 'primary',
    POSTPONED: 'grey-darken-1',
    SUSPENDED: 'orange-darken-2',
    CANCELED: 'red-darken-4',
    TIMED: 'secondary'
  }
  return statusMap[status] || 'default'
}

const fetchData = async () => {
  isDataLoading.value = true
  const competitionId = route.query.id
  try {
    const [eventsResponse, competitionResponse] = await Promise.all([
      api.get(`api/v4/competitions/${competitionId}/matches`),
      api.get(`api/v4/competitions/${competitionId}`)
    ])
    eventList.value = eventsResponse.data.matches
    selectedCompetition.value = competitionResponse.data.name
  } catch (error) {
    console.error('Ошибка при загрузке данных:', error)
  } finally {
    isDataLoading.value = false
  }
}

onMounted(() => {
  fetchData()
})
</script>

<style scoped>
.events-wrapper {
  padding: 32px;
}

.nav-header {
  margin-bottom: 8px;
}

.nav-crumbs {
  color: #888;
}

.section-header {
  margin-bottom: 24px;
}

.loading-spinner-row {
  margin-top: 64px;
}

.loading-spinner {
  max-width: 500px;
}

.filter-controls {
  margin-bottom: 32px;
}

.filter-btn {
  width: 100%;
}

.events-list {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.events-table-styled {
  border-radius: 12px;
}

.event-row:hover {
  background-color: #fafafa;
}

.no-events-info {
  border: 2px dashed #e0e0e0;
  background-color: #fcfcfc;
  color: #666;
}
</style>