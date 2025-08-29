<template>
  <v-container fluid class="schedule-view">
    <v-row class="pa-2">
      <v-col class="location-path">
        <v-icon icon="mdi-map-marker-outline" size="small" class="mr-1" />
        <span class="text-caption">Команды > {{ selectedTeam }}</span>
      </v-col>
    </v-row>
    <v-row>
      <v-col>
        <h2 class="main-heading text-h4 font-weight-medium">Расписание игр</h2>
      </v-col>
    </v-row>

    <v-row v-if="isDataLoading" justify="center" class="mt-8">
      <v-col cols="auto">
        <v-progress-circular class="status-spinner" color="accent" indeterminate size="64" />
      </v-col>
    </v-row>

    <template v-else>
      <v-row class="controls-group">
        <v-col cols="12" sm="6" md="4" class="d-flex align-center">
          <v-dialog v-model="filterDialog" max-width="600">
            <template #activator="{ props }">
              <v-btn v-bind="props" prepend-icon="mdi-calendar-range" color="primary" variant="tonal" class="w-100">
                Фильтр по дате
              </v-btn>
            </template>
            <v-card class="pa-4">
              <v-card-title class="text-h6 font-weight-bold">Выбор периода</v-card-title>
              <v-card-text>
                <v-row justify="space-around">
                  <v-col cols="12" sm="6">
                    <v-date-picker v-model="startDate" title="Начальная дата" color="primary" show-current />
                  </v-col>
                  <v-col cols="12" sm="6">
                    <v-date-picker v-model="endDate" title="Конечная дата" color="primary" show-current />
                  </v-col>
                </v-row>
              </v-card-text>
              <v-card-actions class="justify-end">
                <v-btn variant="text" @click="resetDateRange">Сброс</v-btn>
                <v-btn variant="elevated" color="primary" @click="filterDialog = false">Применить</v-btn>
              </v-card-actions>
            </v-card>
          </v-dialog>
        </v-col>
      </v-row>

      <v-row v-if="filteredSchedule.length > 0" class="schedule-list mt-4">
        <v-col cols="12">
          <v-list lines="three" class="pa-0">
            <v-list-item v-for="match in filteredSchedule" :key="match.id" class="match-item my-2 rounded-lg">
              <v-list-item-title class="font-weight-bold">
                {{ formatMatchDate(match.utcDate) }}
              </v-list-item-title>
              <v-list-item-subtitle class="mt-1">
                <v-chip :color="getStatusColor(match.status)" size="small" class="font-weight-bold mr-2">
                  {{ getStatusText(match.status) }}
                </v-chip>
                <span class="text-subtitle-2">{{ match.competition.name }}</span>
              </v-list-item-subtitle>
              <div class="match-info d-flex align-center mt-2">
                <div class="team-name text-body-1 font-weight-bold">
                  {{ match.homeTeam?.name }}
                </div>
                <div class="mx-4 text-h6 font-weight-bold">-</div>
                <div class="team-name text-body-1">
                  {{ match.awayTeam?.name }}
                </div>
                <v-spacer />
                <div v-if="match.status === 'FINISHED'" class="match-score d-flex align-center">
                  <span class="text-h6 font-weight-bold">{{ match.score?.fullTime.home }}</span>
                  <span class="mx-1">:</span>
                  <span class="text-h6 font-weight-bold">{{ match.score?.fullTime.away }}</span>
                </div>
                <div v-else class="text-body-2">Счет не определен</div>
              </div>
            </v-list-item>
          </v-list>
        </v-col>
      </v-row>

      <v-row v-else class="mt-8">
        <v-col cols="12">
          <v-alert type="info" variant="tonal" class="text-center">
            <div class="text-subtitle-1">Нет матчей в выбранном диапазоне.</div>
          </v-alert>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '@/api'

const route = useRoute()
const startDate = ref(null)
const endDate = ref(null)
const selectedTeam = ref(null)
const matchSchedule = ref([])
const isDataLoading = ref(false)
const filterDialog = ref(false)

const filteredSchedule = computed(() => {
  if (!startDate.value || !endDate.value) return matchSchedule.value
  const from = new Date(startDate.value).setHours(0, 0, 0, 0)
  const to = new Date(endDate.value).setHours(23, 59, 59, 999)

  return matchSchedule.value.filter(match => {
    const matchDate = new Date(match.utcDate).getTime()
    return matchDate >= from && matchDate <= to
  })
})

const resetDateRange = () => {
  startDate.value = null
  endDate.value = null
}

const formatMatchDate = (dateString) => {
  const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('ru-RU', options);
}

const getStatusText = (status) => {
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

const getStatusColor = (status) => {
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
  const teamId = route.query.id
  try {
    const [matchesResponse, teamResponse] = await Promise.all([
      api.get(`api/v4/teams/${teamId}/matches`),
      api.get(`api/v4/teams/${teamId}`)
    ])
    matchSchedule.value = matchesResponse.data.matches
    selectedTeam.value = teamResponse.data.shortName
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
.schedule-view {
  padding: 32px;
}

.location-path {
  color: #888;
  padding: 0;
  margin-bottom: 8px;
}

.main-heading {
  margin-bottom: 24px;
}

.status-spinner {
  margin: 64px auto;
}

.controls-group {
  margin-bottom: 32px;
}

.schedule-list {
  background-color: #f7f7f7;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
}

.match-item {
  background-color: white !important;
  border: 1px solid #e0e0e0;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.03);
}

.match-item:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}
</style>